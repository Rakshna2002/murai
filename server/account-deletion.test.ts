import { expect, test, vi } from "vitest";
import { createAccountDeletion } from "../supabase/functions/murai-delete-account/index.ts";

const origin = "http://127.0.0.1:4195";
const endpoint = "https://fixture.example";
const userId = "e32f8750-8616-43d4-88d0-1b110008aec4";
const otherId = "32f488c0-5265-4af5-a12f-99b565236953";
const settings = {
	projectUrl: endpoint,
	publicKey: "test-publishable",
	adminKey: "test-admin",
	allowedOrigins: [origin],
};

function request(options: RequestInit = {}) {
	return new Request(`${endpoint}/functions/v1/murai-delete-account`, {
		method: "POST",
		headers: {
			origin,
			authorization: "Bearer test-session",
			"x-murai-confirm": "delete-account",
		},
		...options,
	});
}

test("preflights are scoped to the app origin, and an unconfirmed or unsigned request performs no auth operation", async () => {
	const provider = vi.fn<typeof fetch>();
	const deletion = createAccountDeletion(settings, provider);
	const preflight = await deletion(
		request({ method: "OPTIONS", headers: { origin } }),
	);
	expect(preflight.status).toBe(204);
	expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(origin);
	expect(
		(await deletion(request({ headers: { origin: "https://other.example" } })))
			.status,
	).toBe(403);
	expect((await deletion(request({ method: "GET" }))).status).toBe(405);
	expect(
		(
			await deletion(
				request({ headers: { origin, apikey: "test-publishable" } }),
			)
		).status,
	).toBe(401);
	expect(
		(
			await deletion(
				request({ headers: { origin, authorization: "Bearer test-session" } }),
			)
		).status,
	).toBe(400);
	expect(provider).not.toHaveBeenCalled();
});

test("deletion uses only the identity returned by Auth, even if a caller submits another id", async () => {
	const provider = vi
		.fn<typeof fetch>()
		.mockResolvedValueOnce(
			Response.json({ id: userId, role: "authenticated", is_anonymous: false }),
		)
		.mockResolvedValueOnce(Response.json({}));
	const deletion = createAccountDeletion(settings, provider);
	const response = await deletion(
		request({ body: JSON.stringify({ userId: otherId }) }),
	);
	expect(response.status).toBe(200);
	expect(await response.json()).toEqual({ deleted: true });
	expect(response.headers.get("Cache-Control")).toBe("no-store");
	expect(provider).toHaveBeenNthCalledWith(
		1,
		new URL("/auth/v1/user", endpoint),
		expect.objectContaining({
			headers: {
				authorization: "Bearer test-session",
				apikey: "test-publishable",
			},
		}),
	);
	expect(provider).toHaveBeenNthCalledWith(
		2,
		new URL(`/auth/v1/admin/users/${userId}`, endpoint),
		expect.objectContaining({
			method: "DELETE",
			body: JSON.stringify({ should_soft_delete: false }),
		}),
	);
});

test("expired sessions and anonymous identities cannot invoke admin deletion", async () => {
	for (const authResponse of [
		new Response(null, { status: 401 }),
		Response.json({ id: userId, role: "authenticated", is_anonymous: true }),
		Response.json({ id: userId, role: "service_role" }),
	]) {
		const provider = vi.fn<typeof fetch>().mockResolvedValueOnce(authResponse);
		const response = await createAccountDeletion(settings, provider)(request());
		expect(response.status).toBe(401);
		expect(provider).toHaveBeenCalledTimes(1);
	}
});

test("a provider error never reports deletion or exposes the provider body", async () => {
	const provider = vi
		.fn<typeof fetch>()
		.mockResolvedValueOnce(Response.json({ id: userId, role: "authenticated" }))
		.mockResolvedValueOnce(
			Response.json({ detail: "private provider response" }, { status: 500 }),
		);
	const response = await createAccountDeletion(settings, provider)(request());
	expect(response.status).toBe(502);
	expect(await response.json()).toEqual({ error: "deletion_unconfirmed" });
});

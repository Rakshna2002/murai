type Settings = {
	projectUrl: string;
	publicKey: string;
	adminKey: string;
	allowedOrigins: readonly string[];
};

declare const Deno: {
	env: { get(name: string): string | undefined };
	serve(handler: (request: Request) => Promise<Response>): void;
};

function defaultKey(name: string, legacy: string) {
	const configured = Deno.env.get(name);
	if (configured) {
		const keys = JSON.parse(configured) as { default?: unknown };
		if (typeof keys.default === "string") return keys.default;
	}
	return Deno.env.get(legacy) ?? "";
}

export function createAccountDeletion(settings: Settings, fetchAuth = fetch) {
	return async (request: Request) => {
		const origin = request.headers.get("origin");
		const headers = new Headers({
			"Cache-Control": "no-store",
			Vary: "Origin",
		});
		const result = (status: number, body: object) =>
			Response.json(body, { status, headers });
		if (origin) {
			if (!settings.allowedOrigins.includes(origin))
				return result(403, { error: "origin_denied" });
			headers.set("Access-Control-Allow-Origin", origin);
			headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
			headers.set(
				"Access-Control-Allow-Headers",
				"authorization, apikey, x-client-info, content-type, x-murai-confirm",
			);
		}
		if (request.method === "OPTIONS")
			return new Response(null, { status: 204, headers });
		if (request.method !== "POST")
			return result(405, { error: "method_not_allowed" });
		const auth = request.headers.get("authorization");
		if (!auth || !/^Bearer [^\s,]+$/i.test(auth))
			return result(401, { error: "sign_in_required" });
		if (request.headers.get("x-murai-confirm") !== "delete-account")
			return result(400, { error: "confirmation_required" });
		if (!(settings.projectUrl && settings.publicKey && settings.adminKey)) {
			return result(503, { error: "account_service_unavailable" });
		}

		try {
			const current = await fetchAuth(
				new URL("/auth/v1/user", settings.projectUrl),
				{
					headers: { authorization: auth, apikey: settings.publicKey },
					signal: AbortSignal.timeout(8000),
					redirect: "error",
				},
			);
			if ([401, 403, 404].includes(current.status))
				return result(401, { error: "sign_in_required" });
			if (!current.ok)
				return result(502, { error: "account_service_unavailable" });
			const user = (await current.json()) as {
				id?: unknown;
				role?: unknown;
				is_anonymous?: unknown;
			};
			if (
				user.role !== "authenticated" ||
				user.is_anonymous === true ||
				typeof user.id !== "string" ||
				!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(user.id)
			) {
				return result(401, { error: "sign_in_required" });
			}
			// The verified caller is the only target. Account progress cascades from auth.users.
			const deletion = await fetchAuth(
				new URL(`/auth/v1/admin/users/${user.id}`, settings.projectUrl),
				{
					method: "DELETE",
					headers: {
						apikey: settings.adminKey,
						authorization: `Bearer ${settings.adminKey}`,
						"content-type": "application/json",
					},
					body: JSON.stringify({ should_soft_delete: false }),
					signal: AbortSignal.timeout(8000),
					redirect: "error",
				},
			);
			return deletion.ok
				? result(200, { deleted: true })
				: result(502, { error: "deletion_unconfirmed" });
		} catch {
			return result(502, { error: "deletion_unconfirmed" });
		}
	};
}

if (typeof Deno !== "undefined") {
	Deno.serve(
		createAccountDeletion({
			projectUrl: Deno.env.get("SUPABASE_URL") ?? "",
			publicKey: defaultKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY"),
			adminKey: defaultKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"),
			allowedOrigins: (Deno.env.get("MURAI_ACCOUNT_ORIGINS") ?? "")
				.split(",")
				.map((origin) => origin.trim())
				.filter(Boolean),
		}),
	);
}

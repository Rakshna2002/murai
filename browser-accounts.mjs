import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import { createServer } from "vite";

const endpoint = "https://murai-account-preview.example";
process.env.VITE_SUPABASE_URL = endpoint;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_browser_test";
process.env.VITE_SUPABASE_ACCOUNT_DELETION = "true";

const server = await createServer({
	server: { host: "127.0.0.1", port: 4192, strictPort: true },
});
await server.listen();
const browser = await chromium.launch({ channel: "msedge" });

const email = "learner@example.test";
const user = {
	id: randomUUID(),
	email,
	aud: "authenticated",
	app_metadata: {},
	user_metadata: {},
};
const csss = "verified-csss-v1";
let row = null;
let deleted = false;
const requests = [];

async function openDevice() {
	const device = await browser.newContext({
		viewport: { width: 390, height: 844 },
	});
	await device.route(`${endpoint}/**`, async (route) => {
		const request = route.request();
		const path = new URL(request.url()).pathname;
		requests.push(path);
		const respond = (data, status = 200) =>
			route.fulfill({
				status,
				json: data,
				headers: { "access-control-allow-origin": "*" },
			});
		if (path === "/auth/v1/otp") {
			assert.equal(request.postDataJSON().email, email);
			return respond({});
		}
		if (path === "/auth/v1/verify") {
			const body = request.postDataJSON();
			if (body.token !== "123456")
				return respond({ message: "Invalid code" }, 403);
			return respond({
				user,
				access_token: "browser-fixture",
				refresh_token: "browser-fixture",
				token_type: "bearer",
				expires_in: 3600,
			});
		}
		if (path === "/auth/v1/logout") return respond({});
		assert.equal(request.headers().authorization, "Bearer browser-fixture");
		if (path === "/functions/v1/murai-delete-account") {
			assert.equal(request.method(), "POST");
			assert.equal(request.headers()["x-murai-confirm"], "delete-account");
			deleted = true;
			row = null;
			return respond({ deleted: true });
		}
		if (path === "/rest/v1/murai_account_progress")
			return respond(row ? [row] : []);
		if (path === "/rest/v1/rpc/murai_write_account_progress") {
			const { expected_revision, next_progress } = request.postDataJSON();
			if (expected_revision !== (row?.revision ?? null)) return respond(null);
			assert(
				next_progress === null ||
					JSON.stringify(next_progress) === JSON.stringify({ [csss]: 1 }),
			);
			row = { revision: randomUUID(), progress: next_progress };
			return respond(row.revision);
		}
		throw Error(`Unexpected mock request to ${path}`);
	});
	const page = await device.newPage();
	page.setDefaultTimeout(6000);
	await page.goto("http://127.0.0.1:4192");
	return page;
}

function button(page, name) {
	return page.getByRole("button", { name, exact: true });
}

async function signIn(page, retry = false) {
	await page.getByTitle("Privacy and storage").click();
	await button(page, "Account progress").click();
	await page.getByLabel("Email", { exact: true }).fill(email);
	await button(page, "Email me a sign-in code").click();
	if (retry) {
		await page.getByLabel("Email code").fill("000000");
		await button(page, "Verify code").click();
		await page
			.getByRole("alert")
			.filter({ hasText: "The code could not be verified" })
			.waitFor();
	}
	await page.getByLabel("Email code").fill("123456");
	await button(page, "Verify code").click();
	await button(page, "Check account copy").waitFor();
}

try {
	const first = await openDevice();
	await button(first, "Find scholarships").click();
	await first.getByLabel("Career or program").fill("BSc Nursing");
	await button(first, "Search scholarships").click();
	await button(first, "Start PM-USP CSSS · Fresh application").click();
	await button(first, "Mark complete").click();
	assert.deepEqual(requests, []);
	await signIn(first, true);
	await button(first, "Check account copy").click();
	await button(first, "Save device progress to account").waitFor();
	assert.equal(row, null);
	await first.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
	assert.deepEqual(
		await first.evaluate(async () =>
			(await window.axe.run()).violations.map(({ id }) => id),
		),
		[],
	);
	await button(first, "Save device progress to account").click();
	await first.getByText("Progress saved to your account.").waitFor();
	assert.deepEqual(row.progress, { [csss]: 1 });

	const second = await openDevice();
	await signIn(second);
	await button(second, "Check account copy").click();
	await second
		.getByText(/PM-USP CSSS.*new on this device.*1 completed in account/)
		.waitFor();
	await button(second, "Apply listed progress to this device").click();
	await button(second, "My journeys").click();
	await second
		.getByRole("button", { name: /^PM-USP CSSS · Fresh application · 1\// })
		.waitFor();

	row.revision = randomUUID();
	first.once("dialog", (dialog) => dialog.accept());
	await button(first, "Erase account progress").click();
	await first
		.getByRole("alert")
		.filter({ hasText: "changed on another device" })
		.waitFor();
	await button(first, "Check account copy").click();
	first.once("dialog", (dialog) => dialog.accept());
	await button(first, "Erase account progress").click();
	await first.getByText("Account progress erased.").waitFor();
	await button(first, "Sign out").click();
	await first
		.getByText("Signed out. Device journeys are still available.")
		.waitFor();
	await button(second, "Close").click();
	await second.getByTitle("Privacy and storage").click();
	await button(second, "Account progress").click();
	await button(second, "Delete my account").click();
	assert.equal(
		await button(second, "Permanently delete account").isEnabled(),
		false,
	);
	await second.getByLabel("Type DELETE to confirm").fill("DELETE");
	assert.equal(deleted, false);
	await button(second, "Permanently delete account").click();
	await second
		.getByText("Account deleted. Journeys on this device are still available.")
		.waitFor();
	assert.equal(deleted, true);
	await button(second, "Close").click();
	await button(second, "My journeys").click();
	await second
		.getByRole("button", { name: /^PM-USP CSSS · Fresh application · 1\// })
		.waitFor();
	console.log(
		"Account opt-in, two-device copy, erasure, account deletion confirmation, and local journey preservation passed with the provider fixture",
	);
} finally {
	await browser.close();
	await server.close();
}

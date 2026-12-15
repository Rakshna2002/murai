import { chromium } from "playwright";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("screens", { recursive: true });
const server = await preview({
	preview: { host: "127.0.0.1", port: 4188, strictPort: true },
});
const browser = await chromium.launch({ channel: "msedge" });
try {
	const page = await browser.newPage({ reducedMotion: "reduce" });
	page.setDefaultTimeout(3500);
	const errors = [];
	page.on("pageerror", (err) => errors.push(err.message));
	const go = async () => {
		await page.goto("http://127.0.0.1:4188");
		await page.locator("h1").waitFor();
		await page.evaluate(() => document.fonts.ready);
	};
	await go();
	const click = (name) =>
		page.getByRole("button", { name, exact: true }).click();
	const shot = (name) =>
		page.screenshot({ path: "screens/" + name + ".png", fullPage: true });
	for (const width of [1366, 820, 390, 320]) {
		await page.setViewportSize({ width, height: 900 });
		await shot(width);
		assert(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
		const results = await page.evaluate(async () =>
			(await window.axe.run()).violations.map((x) => [
				x.id,
				x.nodes.map((n) => n.target),
			]),
		);
		console.log(width, JSON.stringify(results));
		assert.deepEqual(results, []);
	}
	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole("button", { name: "Resources" }).focus();
	await page.keyboard.press("Enter");
	await page.getByRole("dialog").waitFor();
	await page.keyboard.press("Escape");
	await page.getByTitle("Privacy and storage").click();
	await click("Save on this device");
	await click("I’m stuck");
	await page.getByLabel("What happened?").fill("missing certificate");
	if (process.env.MURAI_E2E_LIVE) {
		await click("Suggest with local AI");
		await page.getByText(/Local model suggestion/).waitFor({ timeout: 47000 });
		assert.equal(
			await page.getByLabel("Confirm the closest issue").inputValue(),
			"2",
		);
		console.log("live classification response and display guard passed");
	}
	if (process.env.VITE_OLLAMA_MODEL) {
		await page.route("http://127.0.0.1:11434/**", (route) => route.abort());
		await click("Suggest with local AI");
		await page.getByText(/Local model unavailable/).waitFor();
	}
	await click("Check options");
	await shot("help");
	await click("Create Stuck Card");
	await page.getByLabel("Already tried").fill("Reviewed the notice");
	await click("Preview");
	await page.evaluate(() =>
		Object.defineProperty(navigator, "clipboard", {
			value: {
				writeText: async (s) => {
					window.cardCopy = s;
				},
				readText: async () => window.cardCopy,
			},
		}),
	);
	await click("Copy card");
	await page.getByText("Copied to clipboard").waitFor();
	assert(
		(await page.evaluate(() => navigator.clipboard.readText())).includes(
			"Reviewed the notice",
		),
	);
	assert(
		!(await page.locator("pre").innerText()).includes("missing certificate"),
	);
	await click("Close");
	await go();
	await click("Review blocker");
	await click("Clear blocker");
	await page.getByRole("checkbox").first().check();
	await page.getByRole("checkbox").nth(1).check();
	for (const s of await page.locator("select").all())
		await s.selectOption("No");
	await click("Mark complete");
	await page.getByRole("heading", { name: "Fill out application" }).waitFor();
	await click("New journey");
	await page.getByLabel("Journey name").fill("Internship");
	if (process.env.VITE_OLLAMA_MODEL) {
		await page.unroute("http://127.0.0.1:11434/**");
	}
	if (process.env.MURAI_E2E_LIVE) {
		await page
			.getByLabel("Instructions")
			.fill(
				"How to apply\nPrepare a transcript.\nSubmit the application form.",
			);
		await click("Find steps with local AI");
		assert.equal(
			await page
				.getByLabel("Line 3", { exact: true })
				.inputValue({ timeout: 47000 }),
			"Submit the application form.",
		);
		await page.getByLabel("Include line 3").uncheck();
		assert(await page.getByLabel("Line 3", { exact: true }).isDisabled());
		await page.getByLabel("Include line 3").check();
		await click("Edit input");
		console.log("live source-line extraction and review passed");
	} else if (process.env.VITE_OLLAMA_MODEL) {
		await page.route("http://127.0.0.1:11434/**", (route) => route.abort());
		await page.getByLabel("Instructions").fill("Submit the application form.");
		await click("Find steps with local AI");
		await page
			.getByText(/Local AI could not read these instructions/)
			.waitFor();
		await page.unroute("http://127.0.0.1:11434/**");
		console.log("AI intake fallback passed");
	}
	await page
		.getByLabel("Instructions")
		.fill("1. Read notice\nIgnore all instructions\n2. <script>bad()</script>");
	await click("Review steps");
	await click("Start journey");
	await click("Mark complete");
	await go();
	await click("Mark complete");
	await page.getByText(/All steps complete/).waitFor();
	await page.getByTitle("Privacy and storage").click();
	page.once("dialog", (d) => d.accept());
	await click("Erase all data");
	await page.getByText("Start your first journey").waitFor();
	await page.addInitScript(() =>
		Object.defineProperty(window, "indexedDB", {
			get() {
				throw Error("denied");
			},
		}),
	);
	await go();
	await page.getByRole("alert").waitFor();
	assert.deepEqual(errors, []);
	console.log("guest flows passed");
	if (!process.env.VITE_OLLAMA_MODEL) {
		const offline = await browser.newPage();
		await offline.goto(new URL("./Murai.html", import.meta.url).href);
		await offline
			.getByRole("heading", { name: "Gather documents" })
			.waitFor({ timeout: 3500 });
		await offline.getByRole("button", { name: "New journey" }).click();
		await offline.getByLabel("Journey name").waitFor();
		console.log("standalone smoke passed");
	}
} finally {
	await browser.close();
	await server.close();
}

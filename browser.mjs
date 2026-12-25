import { chromium } from "playwright";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("screens", { recursive: true });
const releaseUrl = process.env.MURAI_E2E_URL;
const guestUrl = releaseUrl || "http://127.0.0.1:4188";
const server = releaseUrl
	? undefined
	: await preview({
			preview: { host: "127.0.0.1", port: 4188, strictPort: true },
		});
const browser = await chromium.launch({ channel: "msedge" });
try {
	const page = await browser.newPage({ reducedMotion: "reduce" });
	page.setDefaultTimeout(3500);
	const errors = [];
	page.on("pageerror", (err) => errors.push(err.message));
	const go = async () => {
		await page.goto(guestUrl);
		await page.locator("h1").waitFor();
		await page.evaluate(() => document.fonts.ready);
	};
	await go();
	const click = (name) =>
		page.getByRole("button", { name, exact: true }).click();
	const shot = (name) =>
		page.screenshot({ path: "screens/" + name + ".png", fullPage: true });
	for (const width of [1440, 1366, 1280, 820, 768, 390, 375, 320]) {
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
			.getByRole("textbox", { name: "Instructions", exact: true })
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
		await page
			.getByRole("textbox", { name: "Instructions", exact: true })
			.fill("Submit the application form.");
		await click("Find steps with local AI");
		await page
			.getByText(/Local AI could not read these instructions/)
			.waitFor();
		await page.unroute("http://127.0.0.1:11434/**");
		console.log("AI intake fallback passed");
	}
	await page
		.getByRole("textbox", { name: "Instructions", exact: true })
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
	const stalledStorage = await browser.newPage({
		viewport: { width: 375, height: 812 },
	});
	await stalledStorage.addInitScript(() => {
		IDBFactory.prototype.open = () => new EventTarget();
	});
	await stalledStorage.goto(guestUrl);
	await stalledStorage
		.getByRole("button", { name: "Find scholarships" })
		.waitFor({ timeout: 5_000 });
	await stalledStorage.getByText(/Saved journeys couldn’t be opened/).waitFor();
	await stalledStorage.getByRole("button", { name: "New journey" }).click();
	await stalledStorage.getByLabel("Journey name").fill("Temporary journey");
	await stalledStorage
		.getByRole("textbox", { name: "Instructions", exact: true })
		.fill("1. Review the application notice");
	await stalledStorage.getByRole("button", { name: "Review steps" }).click();
	await stalledStorage.getByRole("button", { name: "Start journey" }).click();
	stalledStorage.once("dialog", (dialog) => dialog.dismiss());
	await stalledStorage.getByRole("button", { name: "Retry loading" }).click();
	await stalledStorage
		.getByRole("heading", { name: "Temporary journey" })
		.waitFor();
	await stalledStorage.getByTitle("Privacy and storage").click();
	assert(
		await stalledStorage
			.getByRole("button", { name: "Erase all data" })
			.isDisabled(),
	);
	await stalledStorage.close();
	console.log(
		"Stalled device storage falls back to usable session mode and protects session edits on retry",
	);
	const guides = await browser.newPage({
		viewport: { width: 390, height: 844 },
	});
	await guides.clock.setFixedTime(new Date("2026-12-20T09:00:00Z"));
	await guides.goto(guestUrl);
	const guideButton = (name) =>
		guides.getByRole("button", { name, exact: true }).click();
	const browseGuides = async () => {
		await guideButton("New journey");
		await guideButton("Browse verified journeys");
	};
	await guides.getByTitle("Privacy and storage").click();
	await guideButton("Save on this device");
	const catalog = [
		[
			"PM-USP CSSS · Fresh application",
			"https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf",
			5,
		],
		[
			"AICTE Swanath · Fresh application",
			"https://dte.nagaland.gov.in/wp-content/uploads/2026/10/Swanath-Scheme.pdf",
			4,
		],
		[
			"Nagaland · Common Scholarship Portal",
			"https://scholarship.nagaland.gov.in/how-to-apply",
			6,
		],
		[
			"Odisha · State scholarship application",
			"https://scholarship.odisha.gov.in/website/how-to-apply",
			4,
		],
		[
			"Kerala · e-grantz post-matric application",
			"https://egrantz.kerala.gov.in/Registration/get_allfaqs",
			5,
		],
	];
	for (const [name, source, steps] of catalog) {
		await browseGuides();
		if (name.startsWith("PM-USP")) {
			await guides.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
			assert.deepEqual(
				await guides.evaluate(async () =>
					(await window.axe.run()).violations.map((v) => v.id),
				),
				[],
			);
		}
		await guideButton(`Start ${name}`);
		await guides.getByRole("heading", { name, exact: true }).waitFor();
		assert.equal(
			await guides.locator(".detail a.source").first().getAttribute("href"),
			source,
		);
		for (let step = 0; step < steps; step++) await guideButton("Mark complete");
		await guides.getByText(/All steps complete/).waitFor();
	}
	await guides.reload();
	await browseGuides();
	await guideButton("Resume Kerala · e-grantz post-matric application");
	await guides.getByText(/All steps complete/).waitFor();
	await guideButton("Find scholarships");
	await guides
		.getByLabel("Career or program")
		.fill("I want to learn underwater welding");
	await guideButton("Search scholarships");
	await guides.getByText("0 matches.").waitFor();
	await guides
		.getByLabel("Career or program")
		.fill("I want to study B.Sc. Nursing");
	await guideButton("Search scholarships");
	await guides.getByText("6 matches for Nursing · undergraduate.").waitFor();
	await guides.getByLabel("Open applications only").check();
	await guides.getByText("2 matches for Nursing · undergraduate.").waitFor();
	await guides
		.getByText(/published student application deadline is 31 December 2026/)
		.first()
		.waitFor();
	await guides.getByLabel("Open applications only").uncheck();
	await guides
		.getByRole("heading", { name: "PM-USP CSSS · Fresh application" })
		.waitFor();
	await guides
		.getByRole("heading", {
			name: "Reliance Foundation Undergraduate Scholarship",
		})
		.waitFor();
	await guides.getByLabel("Funding type").selectOption("Private");
	await guides.getByText("3 matches for Nursing · undergraduate.").waitFor();
	await guides.getByText(/deadline was 15 December 2026/).waitFor();
	await guides.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
	assert.deepEqual(
		await guides.evaluate(async () =>
			(await window.axe.run()).violations.map((v) => v.id),
		),
		[],
	);
	await guideButton("Start HDFC Bank Parivartan ECSS");
	assert.equal(
		await guides.locator(".detail a.source").first().getAttribute("href"),
		"https://www.parivartanecss.com/",
	);
	await guideButton("Mark complete");
	await guides.reload();
	await guides
		.getByRole("heading", { name: "Prepare your evidence privately" })
		.waitFor();
	await guideButton("Find scholarships");
	await guides.getByLabel("Career or program").fill("MBBS");
	await guideButton("Search scholarships");
	const jindal = guides
		.getByRole("article")
		.filter({ hasText: "Sitaram Jindal Foundation Scholarship" });
	await jindal.getByText("Open year-round", { exact: true }).waitFor();
	const ffe = guides
		.getByRole("article")
		.filter({ hasText: "WSP–Foundation For Excellence Scholarship" });
	await ffe.getByText("Confirm with provider", { exact: true }).waitFor();
	await guides.getByLabel("Funding type").selectOption("Private");
	await guides.getByLabel("Open applications only").check();
	await guides.getByText("1 match for Medicine · undergraduate.").waitFor();
	await guideButton("Start Sitaram Jindal Foundation Scholarship");
	await guides
		.getByRole("heading", {
			name: "Check the Foundation’s course and year rules",
		})
		.waitFor();
	await guideButton("Find scholarships");
	await guides.getByLabel("Career or program").fill("BSc agriculture");
	await guideButton("Search scholarships");
	const azim = guides
		.getByRole("article")
		.filter({ hasText: "Azim Premji Scholarship" });
	await azim.getByText("Upcoming", { exact: true }).waitFor();
	await azim.getByText(/Round 2 fresh-submission window/).waitFor();
	const icar = guides
		.getByRole("article")
		.filter({ hasText: "ICAR National Talent Scholarship" });
	await icar.getByText(/paperwork to release the award/).waitFor();
	await icar.getByText("Paperwork window open", { exact: true }).waitFor();
	await guides.getByLabel("Open applications only").check();
	await icar.waitFor({ state: "detached" });
	await guides.getByLabel("Open applications only").uncheck();
	await guideButton("Start ICAR National Talent Scholarship · Undergraduate");
	await guides
		.getByRole("heading", { name: "Check the ICAR admission route" })
		.waitFor();
	await guideButton("Find scholarships");
	await guides
		.getByLabel("Career or program")
		.fill("Diploma in computer science");
	await guideButton("Search scholarships");
	const maha = guides
		.getByRole("article")
		.filter({ hasText: "Maharashtra Rajarshi" });
	await maha.getByText(/Maharashtra domicile, CAP admission/).waitFor();
	const nec = guides
		.getByRole("article")
		.filter({ hasText: "North Eastern Council Merit Scholarship" });
	await nec.getByText(/shows renewal dates/).waitFor();
	const pankh = guides
		.getByRole("article")
		.filter({ hasText: "Tata Capital Pankh Scholarship" });
	await pankh.getByText(/published deadline is 31 December 2026/).waitFor();
	await guideButton(
		"Start Maharashtra Rajarshi Shahu Maharaj Fee Scholarship · DTE",
	);
	await guides
		.getByRole("heading", {
			name: "Check CAP admission and Maharashtra domicile",
		})
		.waitFor();
	await guideButton("Find scholarships");
	const validationGoal = guides.getByLabel("Career or program");
	await validationGoal.fill("I want to do B.A. LL.B. after Class 12");
	await validationGoal.press("Enter");
	await guides
		.getByRole("heading", { name: "WSP–Foundation For Excellence Scholarship" })
		.waitFor();
	await validationGoal.fill("I want to study physics");
	await validationGoal.press("Enter");
	await guides.getByLabel("Study level").selectOption("doctoral");
	await guides
		.getByRole("status")
		.filter({ hasText: "1 match for Science · doctoral." })
		.waitFor();
	const validationFunding = guides.getByLabel("Funding type");
	await validationFunding.selectOption("Private");
	await guides
		.getByText("No matches with these funding or availability filters.")
		.waitFor();
	const clearFilters = guides.getByRole("button", {
		name: "Clear funding and availability filters",
	});
	await clearFilters.press("Enter");
	assert.equal(
		await validationFunding.evaluate(
			(element) => document.activeElement === element,
		),
		true,
	);
	await guides
		.getByRole("heading", { name: "North Eastern Council Merit Scholarship" })
		.waitFor();
	await guides.getByLabel("Study level").selectOption("any");
	await validationGoal.fill("BSc Nursing");
	await validationGoal.press("Enter");
	await guides
		.getByRole("checkbox", {
			name: "Prioritize scholarships for students with disabilities",
		})
		.check();
	const disabilityScholarship =
		"Post-Matric Scholarship for Students with Disabilities";
	assert.equal(
		await guides.getByRole("article").first().getByRole("heading").innerText(),
		disabilityScholarship,
	);
	await guides.getByText("6 matches for Nursing · undergraduate.").waitFor();
	await guideButton(`Follow ${disabilityScholarship}`);
	await guides
		.getByRole("button", { name: `Unfollow ${disabilityScholarship}` })
		.waitFor();
	await guides.reload();
	await guideButton("Scholarship alerts · 1 open");
	await guides.getByRole("heading", { name: disabilityScholarship }).waitFor();
	assert.equal(
		await guides
			.getByRole("link", { name: "Check application dates" })
			.getAttribute("href"),
		"https://scholarships.gov.in/All-Scholarships",
	);
	await guides.clock.setFixedTime(new Date("2027-01-01T09:00:00Z"));
	await guides.reload();
	await guideButton("Scholarship alerts");
	await guides.getByText("Listed window closed", { exact: true }).waitFor();
	await guideButton(`Unfollow ${disabilityScholarship}`);
	await guides
		.getByText(/Follow a scholarship from your search results/)
		.waitFor();
	await guides.keyboard.press("Escape");
	await guideButton("Find scholarships");
	await guides.getByLabel("What are you looking for?").selectOption("school");
	const homeState = guides.getByLabel("Domicile state or union territory");
	await homeState.selectOption("Rajasthan");
	await guides.getByLabel("Current or planned class").selectOption("11");
	await guides
		.getByRole("button", { name: "Show school funding" })
		.press("Enter");
	const rajasthan = guides
		.getByRole("article")
		.filter({ hasText: "Rajasthan · SC post-matric scholarship" });
	await rajasthan.getByText("Check published requirements").press("Enter");
	await rajasthan.getByText("Check this condition", { exact: true }).waitFor();
	const category = rajasthan.getByLabel(/Scheduled Caste certificate/);
	await category.selectOption("yes");
	await category
		.locator('option[value="yes"]:checked')
		.waitFor({ state: "attached" });
	await homeState.selectOption("Tamil Nadu");
	await guides.getByRole("heading", { name: /Tamil Nadu · BC/ }).waitFor();
	await rajasthan.waitFor({ state: "detached" });
	await homeState.selectOption("Punjab");
	await guides
		.getByRole("heading", { name: "HDFC Bank Parivartan ECSS · School" })
		.waitFor();
	await guides.getByText(/State-specific options are limited/).waitFor();
	await guides
		.getByLabel("What are you looking for?")
		.selectOption("returning");
	await guides.getByLabel("Where did you stop?").selectOption("exams");
	await guides
		.getByRole("heading", { name: "Your next step back to study" })
		.waitFor();
	await guides
		.getByRole("link", { name: /NIOS readmission and credit transfer/ })
		.waitFor();
	await guides.getByRole("dialog").evaluate(async (dialog) => {
		await document.fonts.ready;
		await Promise.all(
			dialog.getAnimations().map((animation) => animation.finished),
		);
	});
	await guides.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
	assert.deepEqual(
		await guides.evaluate(async () =>
			(await window.axe.run()).violations.map(({ id, nodes }) => ({
				id,
				targets: nodes.map(({ target }) => target),
			})),
		),
		[],
	);
	await guides.screenshot({ path: "screens/return-to-study.png" });
	const returnDialog = guides.getByRole("dialog", {
		name: "Find scholarships",
	});
	const headingBefore = await returnDialog
		.getByRole("heading", { name: "Find scholarships" })
		.boundingBox();
	const scrolled = await returnDialog
		.locator(".dialog-body")
		.evaluate((body) => {
			body.scrollTop = body.scrollHeight;
			return body.scrollTop;
		});
	assert(scrolled > 0);
	assert.deepEqual(
		await returnDialog
			.getByRole("heading", { name: "Find scholarships" })
			.boundingBox(),
		headingBefore,
	);
	await returnDialog
		.getByRole("button", { name: "Close", exact: true })
		.click();
	await guideButton("Scholarship alerts");
	const optInName = "Show alerts for new scholarships matching my answers";
	const optIn = guides.getByRole("checkbox", { name: optInName });
	await optIn.check();
	await guides.getByRole("heading", { name: "New matches" }).waitFor();
	const readyAlertToggle = guides.locator(
		'input[aria-describedby="matching-alert-privacy"]:enabled',
	);
	await readyAlertToggle.waitFor();
	await guides.reload();
	await guideButton("Scholarship alerts");
	await guides.getByRole("heading", { name: "New matches" }).waitFor();
	assert.equal(await optIn.isChecked(), true);
	await guides.keyboard.press("Escape");
	await guideButton("Find scholarships");
	await guides.getByLabel("What are you looking for?").selectOption("school");
	await homeState.selectOption("Rajasthan");
	await guides.getByLabel("Current or planned class").selectOption("11");
	await guideButton("Show school funding");
	await rajasthan.getByText("Check published requirements").press("Enter");
	assert.equal(await category.inputValue(), "yes");
	await guides.keyboard.press("Escape");
	await guideButton("Scholarship alerts");
	await guideButton("Clear saved eligibility answers");
	await guides
		.getByRole("heading", { name: "New matches" })
		.waitFor({ state: "detached" });
	await readyAlertToggle.waitFor();
	await guides.reload();
	await guideButton("Find scholarships");
	await guides.getByLabel("What are you looking for?").selectOption("school");
	await homeState.selectOption("Rajasthan");
	await guides.getByLabel("Current or planned class").selectOption("11");
	await guideButton("Show school funding");
	await rajasthan.getByText("Check published requirements").press("Enter");
	assert.equal(await category.inputValue(), "");
	await guideButton("Start Rajasthan · SC post-matric scholarship");
	await guides
		.getByRole("heading", { name: "Check the requirements for your class" })
		.waitFor();
	await guides.clock.setFixedTime(new Date("2026-12-23T09:00:00Z"));
	await guideButton("Find scholarships");
	await homeState.selectOption("Rajasthan");
	await guides.getByLabel("Career or program").fill("BSc Nursing");
	await guideButton("Search scholarships");
	const collegeRoute = guides.getByRole("article").filter({
		hasText: "Rajasthan · SC post-matric scholarship for higher study",
	});
	await collegeRoute.getByText("Open", { exact: true }).waitFor();
	assert.equal(
		await collegeRoute
			.getByRole("link", { name: /Application status source/ })
			.getAttribute("href"),
		"https://sje.rajasthan.gov.in/siteadmin/Uploads/202610281148279158.pdf",
	);
	await collegeRoute
		.getByRole("button", {
			name: "Start Rajasthan · SC post-matric scholarship for higher study",
		})
		.press("Enter");
	await guides
		.getByRole("heading", {
			name: "Confirm your course and Rajasthan eligibility",
		})
		.waitFor();
	await guideButton("Find scholarships");
	await guides.getByLabel("What are you looking for?").selectOption("school");
	await homeState.selectOption("Telangana");
	await guides.getByLabel("Current or planned class").selectOption("5");
	await guideButton("Show school funding");
	const workerRoute = guides.getByRole("article").filter({
		hasText: "Telangana · Pre-matric scholarship for eligible worker families",
	});
	await workerRoute.getByText("Check published requirements").press("Enter");
	await workerRoute.getByLabel(/occupation listed under Component 2/).waitFor();
	assert.equal(
		await workerRoute
			.getByLabel(/annual income|Scheduled Caste certificate/)
			.count(),
		0,
	);
	assert.equal(
		await guides
			.getByRole("heading", { name: "Telangana · SC pre-matric scholarship" })
			.count(),
		0,
	);
	await workerRoute
		.getByRole("button", { name: /^Start Telangana/ })
		.press("Enter");
	await guides
		.getByRole("heading", { name: "Check the requirements for your class" })
		.waitFor();
	assert.equal(
		await guides
			.getByRole("link", { name: "Open official portal" })
			.getAttribute("href"),
		"https://telanganaepass.cgg.gov.in/",
	);
	console.log(
		"Rajasthan higher-study dates and Telangana school component checks passed",
	);
	console.log(
		"School and returning learner routes, local eligibility, and alert controls passed",
	);
	console.log(
		"Scholarship discovery, disability priority, local follows and dated alerts passed",
	);
	await guides.close();
	console.log(
		"Five verified journeys, mobile catalog, official references and saved resume passed",
	);
	const sheet = await browser.newPage();
	await sheet.setContent(
		'<p>Checklist</p><p>Prepare a transcript.</p><p style="page-break-before: always">Submit the application form.</p>',
	);
	const pdf = await sheet.pdf({
		path: "screens/intake-fixture.pdf",
		format: "A4",
	});
	await sheet.setContent(
		'<div style="height:120px;width:120px;background:#143a39"></div>',
	);
	const imageOnly = await sheet.pdf({ format: "A4", printBackground: true });
	const raster = await sheet.evaluate(() => {
		const canvas = document.createElement("canvas");
		canvas.width = 1200;
		canvas.height = 240;
		const context = canvas.getContext("2d");
		context.fillStyle = "white";
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.fillStyle = "black";
		context.font = "56px Arial";
		context.fillText("Submit the application form.", 40, 110);
		return canvas.toDataURL();
	});
	await sheet.setContent(`<img src="${raster}" style="width:100%" alt="">`);
	const scan = await sheet.pdf({
		path: "screens/scanned-intake.pdf",
		format: "A4",
	});
	await sheet.close();
	const intake = await browser.newPage({
		viewport: { width: 390, height: 844 },
	});
	await intake.goto(guestUrl);
	const command = (name) =>
		intake.getByRole("button", { name, exact: true }).click();
	const openIntake = async (type) => {
		await command("New journey");
		await intake.getByLabel("Journey name").fill("Source intake test");
		await intake.getByLabel("Source type").selectOption(type);
	};
	await openIntake("pdf");
	await intake.getByLabel("Instruction PDF").setInputFiles({
		name: "invalid.pdf",
		mimeType: "application/pdf",
		buffer: Buffer.from("invalid"),
	});
	await command("Read PDF");
	await intake
		.getByRole("alert")
		.filter({ hasText: "Choose a valid PDF file" })
		.waitFor();
	await intake.getByLabel("Instruction PDF").setInputFiles({
		name: "image-only.pdf",
		mimeType: "application/pdf",
		buffer: imageOnly,
	});
	await command("Read PDF");
	await intake
		.getByRole("alert")
		.filter({ hasText: "No readable text found" })
		.waitFor({ timeout: 25000 });
	await intake.getByLabel("Instruction PDF").setInputFiles({
		name: "instruction-test.pdf",
		mimeType: "application/pdf",
		buffer: pdf,
	});
	await command("Read PDF");
	await intake.getByLabel("Source excerpt").selectOption({ label: "Page 2" });
	await command(
		process.env.MURAI_E2E_LIVE
			? "Find steps with local AI"
			: "Choose lines manually",
	);
	const pdfLine = intake.getByLabel("Page 2 · Line 1", { exact: true });
	await pdfLine.waitFor({ timeout: 46000 });
	assert.equal(await pdfLine.inputValue(), "Submit the application form.");
	await intake.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
	const intakeViolations = await intake.evaluate(async () =>
		(await window.axe.run()).violations.map((result) => result.id),
	);
	assert.deepEqual(intakeViolations, []);
	if (!process.env.MURAI_E2E_LIVE)
		await intake.getByLabel("Include page 2 · line 1").check();
	await command("Keep steps and review another excerpt");
	await intake.getByText("1 of 30 possible steps kept.").waitFor();
	await intake.getByLabel("Source excerpt").selectOption({ label: "Page 1" });
	await command("Choose lines manually");
	await intake.getByLabel("Include page 1 · line 2").check();
	await command("Start journey");
	await intake
		.getByText("Page 1 · Line 2 · Unverified personal step")
		.waitFor();
	await command("Mark complete");
	await intake
		.getByText("Page 2 · Line 1 · Unverified personal step")
		.waitFor();
	await intake.getByText(/Source fingerprint/).waitFor();
	console.log("PDF import, multi-excerpt ordering and page provenance passed");
	await openIntake("pdf");
	await intake.getByLabel("Instruction PDF").setInputFiles({
		name: "scanned-instructions.pdf",
		mimeType: "application/pdf",
		buffer: scan,
	});
	await command("Read PDF");
	await intake
		.getByLabel("Source excerpt")
		.selectOption({ label: "Page 1 (OCR)" }, { timeout: 25000 });
	await intake.getByText(/Some pages use OCR/).waitFor();
	const recognized = await intake.locator("details pre").textContent();
	assert.equal(recognized.trim(), "Submit the application form.");
	await command(
		process.env.MURAI_E2E_LIVE
			? "Find steps with local AI"
			: "Choose lines manually",
	);
	const scannedLine = intake.getByLabel("Page 1 (OCR) · Line 1", {
		exact: true,
	});
	await scannedLine.waitFor({ timeout: 46000 });
	assert.equal(await scannedLine.inputValue(), "Submit the application form.");
	if (!process.env.MURAI_E2E_LIVE)
		await intake.getByLabel("Include page 1 (ocr) · line 1").check();
	await command("Start journey");
	await intake
		.getByText("Page 1 (OCR) · Line 1 · Unverified personal step")
		.waitFor();
	console.log("Image-only scan recognition and source-linked intake passed");
	if (!releaseUrl) {
		const intakeUrl = `${guestUrl}/api/intake/official`;
		const denied = await intake.request.post(intakeUrl, {
			headers: { Origin: "https://example.com" },
			data: { url: "https://scholarship.nagaland.gov.in/how-to-apply" },
		});
		assert.equal(denied.status(), 403);
		const invalid = await intake.request.post(intakeUrl, {
			headers: { Origin: guestUrl, "Content-Type": "application/json" },
			data: Buffer.from("{"),
		});
		assert.equal(invalid.status(), 400);
		assert.equal(invalid.headers()["x-content-type-options"], "nosniff");
		assert.deepEqual(await invalid.json(), {
			error: "Send a valid source request.",
		});
		await denied.dispose();
		await invalid.dispose();
		console.log(
			"Official intake rejects cross-origin and malformed requests safely",
		);
	}
	if (process.env.MURAI_E2E_LIVE) {
		await openIntake("official");
		await intake
			.getByLabel("Official URL", { exact: true })
			.fill("https://example.com/");
		await command("Read official URL");
		await intake
			.getByRole("alert")
			.filter({ hasText: "Choose one of the supported official URLs" })
			.waitFor();
		await intake.getByLabel("Official source", { exact: true }).selectOption({
			label: "Nagaland Common Scholarship Portal · How to apply",
		});
		await command("Read official URL");
		await intake.getByLabel("Source excerpt").waitFor({ timeout: 17000 });
		const sourceText = await intake.locator("details pre").textContent();
		await command("Find steps with local AI");
		const first = intake.locator('dialog input[maxlength="220"]').first();
		await first.waitFor({ timeout: 46000 });
		assert(sourceText.includes(await first.inputValue()));
		await command("Start journey");
		await intake.getByText(/Retrieved/).waitFor();
		assert.equal(
			await intake
				.getByRole("link", { name: "Open official source" })
				.getAttribute("href"),
			"https://scholarship.nagaland.gov.in/how-to-apply",
		);
		console.log("live official HTML and Ollama intake passed");
		await openIntake("official");
		await intake
			.getByLabel("Official source", { exact: true })
			.selectOption({ label: "National Scholarship Portal · OTR FAQ" });
		await command("Read official URL");
		await intake.getByLabel("Source excerpt").waitFor({ timeout: 17000 });
		assert(
			(
				await intake
					.getByLabel("Source excerpt")
					.locator("option")
					.first()
					.innerText()
			).startsWith("Page 1"),
		);
		await command("Choose lines manually");
		await intake.locator('dialog input[type="checkbox"]').first().check();
		await command("Start journey");
		await intake.getByText(/Retrieved/).waitFor();
		console.log("live official PDF URL and manual review passed");
	}
	if (!process.env.VITE_OLLAMA_MODEL) {
		const offline = await browser.newPage();
		await offline.goto(
			new URL("./Murai.html", releaseUrl || import.meta.url).href,
		);
		await offline
			.getByRole("heading", { name: "Gather documents" })
			.waitFor({ timeout: 3500 });
		await offline.getByRole("button", { name: "New journey" }).click();
		await offline.getByLabel("Journey name").waitFor();
		await offline.getByLabel("Journey name").fill("Offline PDF");
		await offline.getByLabel("Source type").selectOption("pdf");
		await offline.getByLabel("Instruction PDF").setInputFiles({
			name: "instructions.pdf",
			mimeType: "application/pdf",
			buffer: pdf,
		});
		await offline
			.getByRole("button", { name: "Read PDF", exact: true })
			.click();
		await offline
			.getByLabel("Source excerpt")
			.selectOption({ label: "Page 2" });
		console.log("standalone smoke passed");
	}
} finally {
	await browser.close();
	await server?.close();
}

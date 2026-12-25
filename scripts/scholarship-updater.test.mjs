import { expect, test } from "vitest";
import {
	formatReviewReport,
	monitor,
	readNspListings,
} from "./scholarship-updater.mjs";

const row = (title, ends, starts = "01-06-2026") =>
	`<div><h6>${title}</h6><span>Scheme Open from : ${starts}</span><span>Student Application Open till : ${ends}</span><span>Institute Verification Open till: 15-02-2027</span></div>`;
const csss =
	"PM-USP – Central Sector Scheme Of Scholarship For College And University Students (CSSS) (Merit Based Scheme)";
const saksham = (level) =>
	`AICTE - Saksham Scholarship Scheme For Specially Abled Student (Technical ${level}) (Welfare Based Scheme)`;
const old = {
	kind: "window",
	starts: "2026-06-01",
	ends: "2026-12-31",
	url: "https://scholarships.gov.in/All-Scholarships",
	reviewedOn: "2026-12-19",
};
const checked = "2026-12-26";

test("records a limited official alternate alongside the prior primary observations", async () => {
	const primary = { sha256: "last primary snapshot" };
	const prior = { rajasthanNotices: primary };
	const id = "rajasthanNotices";
	const alternateUrl = "https://scholarship.rajasthan.gov.in/";
	const retrieve = (key, source) => {
		if (key !== id || source.url !== alternateUrl)
			throw Object.assign(Error("request ended"), { code: "ABORT_ERR" });
		return Buffer.from(
			"<main><form><h1>Rajasthan scholarship portal</h1><p>Government of Rajasthan official directory of state schemes and responsible departments.</p><p>SCHEME OF POST METRIC SCHOLARSHIP FOR THE SCHEDULE CASTE</p></form></main>",
		);
	};
	const input = { observations: prior, status: {}, today: checked, retrieve };
	const result = await monitor(input);
	expect(result.observations[id]).toMatchObject({
		...primary,
		fallback: { url: alternateUrl },
	});
	expect(result.status).toEqual({});
	expect(result.fallbacks[0]).toMatchObject({
		id,
		reason: "Request timed out",
	});
	const report = formatReviewReport(checked, {}, result);
	expect(report).toContain("Sources reached: 1/");
	expect(report).toContain("Sources with full evidence for this check: 0/");
	expect(report).toContain("Sources with partial evidence: 1");
	expect(report).toMatch(/rajasthanNotices.* · partial evidence/);
	expect(report.split("### Manual checks")[1]).toContain(
		"Check the SJE notice index manually for orders and dates.",
	);
	const repeat = await monitor({ ...input, observations: result.observations });
	expect(repeat.changes).toEqual([]);
	const refused = await monitor({
		...input,
		retrieve: (key, source) =>
			Buffer.from(
				retrieve(key, source)
					.toString()
					.replace(
						"SCHEME OF POST METRIC SCHOLARSHIP FOR THE SCHEDULE CASTE",
						"Service temporarily unavailable and under maintenance",
					),
			),
	});
	expect(refused.failures.find((item) => item.id === id)?.alternateReason).toBe(
		"Expected scheme text missing",
	);
	expect(refused.observations[id]).toEqual(primary);
});
const only = (html) => (id) => {
	if (id !== "nsp") throw Error("Provider unavailable");
	return Buffer.from(html);
};

test("updates Ishan Uday from its named NSP student listing", async () => {
	const id = "verified-ishan-uday-v1";
	const html = row(
		"Ishan Uday Special Scholarship Scheme For NER (Merit Based Scheme)",
		"31-12-2026",
		"16-09-2026",
	);
	const result = await monitor({
		observations: {},
		status: { [id]: old },
		today: checked,
		retrieve: only(html),
	});
	expect(result.status[id]).toEqual({
		...old,
		starts: "2026-09-16",
		reviewedOn: checked,
	});
});

test("parses actual student periods separately from institution deadlines and rejects invalid dates", () => {
	const listings = readNspListings(
		row(csss, "31-12-2026") + row("Invalid entry", "31-02-2027"),
	);
	expect(
		listings[
			"pm usp central sector scheme of scholarship for college and university students csss"
		],
	).toEqual({ state: "open", starts: "2026-06-01", ends: "2026-12-31" });
	expect(listings["invalid entry"]).toEqual({ state: "unconfirmed" });
});
test("proposes an exact title change, records new entries and gives stable results for identical observations", async () => {
	const input = {
		observations: {},
		status: { "verified-csss-v1": old },
		today: checked,
		retrieve: only(
			row(csss, "15-01-2027") + row("New scholarship", "08-01-2027"),
		),
	};
	const result = await monitor(input);
	expect(result.status["verified-csss-v1"]).toEqual({
		...old,
		ends: "2027-01-15",
		reviewedOn: checked,
	});
	expect(result.changes[0].listings.added).toHaveLength(2);
	expect(Object.keys(result.status)).toEqual(["verified-csss-v1"]);
	const retry = await monitor({
		...input,
		observations: result.observations,
		status: result.status,
	});
	expect(retry.changes).toEqual([]);
	expect(retry.status).toEqual(result.status);
});
test("keeps old dates on failures, duplicate rows and conflicting degree and diploma windows", async () => {
	const html =
		row(csss, "15-01-2027") +
		row(csss, "15-01-2027") +
		row(saksham("Degree"), "15-01-2027") +
		row(saksham("Diploma"), "31-12-2026");
	const status = {
		"verified-csss-v1": old,
		"verified-saksham-v1": old,
		"verified-jindal-v1": {
			kind: "rolling",
			url: "https://app.sitaramjindalfoundation.org/Student/FAQ",
			reviewedOn: "2026-12-19",
		},
	};
	const result = await monitor({
		observations: { jindal: { sha256: "previous" } },
		status,
		today: checked,
		retrieve: only(html),
	});
	expect(result.status).toEqual(status);
	expect(result.reviewNeeded).toContainEqual(
		expect.objectContaining({
			id: "verified-saksham-v1",
			issue: "Degree and diploma windows disagree",
		}),
	);
	expect(result.failures.map((item) => item.id)).toContain("jindal");
	expect(result.observations.jindal).toEqual({ sha256: "previous" });
});
test("refreshes an explicitly rolling intake after one week but never on an unconfirmed source", async () => {
	const jindal = "verified-jindal-v1";
	const status = {
		[jindal]: {
			kind: "rolling",
			url: "https://app.sitaramjindalfoundation.org/Student/FAQ",
			reviewedOn: "2026-12-19",
		},
	};
	const retrieve = async (id) => {
		if (id !== "jindal") throw Error("Unavailable");
		return Buffer.from(
			"<main><p>There isn’t a fixed deadline, so you’re welcome to apply for the scholarship anytime throughout the academic year.</p><p>Read the foundation rules before submitting an application.</p></main>",
		);
	};
	const input = { observations: {}, status, today: checked, retrieve };
	const result = await monitor(input);
	expect(result.status[jindal].reviewedOn).toBe(checked);
	const shortRetry = await monitor({ ...input, today: "2026-12-20" });
	expect(shortRetry.status).toEqual(status);
	const uncertain = await monitor({
		...input,
		retrieve: async () =>
			Buffer.from(
				"<body>Contact the foundation to confirm its current deadline and eligibility rules. Read the requirements carefully before opening the application.</body>",
			),
	});
	expect(uncertain.reviewNeeded).toContainEqual(
		expect.objectContaining({ id: jindal }),
	);
	expect(uncertain.status).toEqual(status);
});

test("review report shows prior and proposed windows, source evidence and safe listing changes", async () => {
	const previousHtml =
		row(csss, "31-12-2026") + row("Old listing", "31-12-2026");
	const nextHtml =
		row(csss, "15-01-2027") + row("New listing @not-a-user", "31-01-2027");
	const status = { "verified-csss-v1": old };
	const previous = await monitor({
		observations: {},
		status,
		today: checked,
		retrieve: only(previousHtml),
	});
	const next = await monitor({
		observations: previous.observations,
		status,
		today: checked,
		retrieve: only(nextHtml),
	});
	const report = formatReviewReport(checked, status, next);
	expect(report).toContain(
		"2026-06-01 through 2026-12-31 · checked 2026-12-19 → 2026-06-01 through 2027-01-15",
	);
	expect(report).toContain(
		"[Official source](https://scholarships.gov.in/All-Scholarships)",
	);
	expect(report).toContain("Newly observed (1)");
	expect(report).toContain("new listing not a user");
	expect(report).not.toContain("@not-a-user");
	expect(report).toContain("No longer observed (1)");
	expect(report).toContain("old listing");
	expect(report).toContain("Application dates or status changed (1)");
	expect(report).toContain("Source unavailable. Prior evidence retained.");
});

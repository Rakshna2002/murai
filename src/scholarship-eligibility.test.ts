import { expect, test, vi } from "vitest";
import { library, startVerified } from "./engine";
import {
	findSchoolScholarships,
	findScholarships,
} from "./scholarship-discovery";
import {
	checkScholarship,
	currentMatchingScholarships,
	eligibilityKey,
	eligibilityRules,
	normalizeScholarshipChecks,
	type EligibilityAnswers,
} from "./scholarship-eligibility";
import { verifiedTemplate } from "./verified-journeys";

const depwd = "verified-depwd-postmatric-v1";

test("Telangana keeps its school funding components and questions distinct", () => {
	const sc = "verified-ts-sc-school-v1";
	const occupation = "verified-ts-occupation-school-v1";
	const ids = (schoolClass: number, state: string) =>
		findSchoolScholarships(schoolClass, state).map(
			({ templateId }) => templateId,
		);
	expect(ids(5, "Telangana")).toContain(occupation);
	expect(ids(5, "Telangana")).not.toContain(sc);
	expect(ids(9, "Telangana")).toEqual(expect.arrayContaining([sc, occupation]));
	expect(ids(9, "Tamil Nadu")).not.toContain(occupation);
	expect(eligibilityRules[occupation]?.required).not.toHaveProperty("category");
	expect(eligibilityRules[occupation]?.required).not.toHaveProperty("income");
	expect(checkScholarship(occupation, yesAnswers(sc))).toBe("unknown");
	for (const id of [sc, occupation]) {
		const template = verifiedTemplate(id);
		expect(template && library.parse([startVerified(template)])[0].id).toBe(id);
	}
});
vi.mock("../data/scholarship-status.json", async (importOriginal) => {
	const { default: actual } = await importOriginal<{
		default: Record<string, unknown>;
	}>();
	return {
		default: {
			...actual,
			"verified-depwd-postmatric-v1": {
				kind: "window",
				starts: "2026-12-20",
				ends: "2026-12-31",
				url: "https://scholarships.gov.in/All-Scholarships",
				reviewedOn: "2026-12-19",
			},
		},
	};
});

function yesAnswers(id: string): EligibilityAnswers {
	const rules = eligibilityRules[id];
	if (!rules) throw new Error("Missing reviewed rules");
	return Object.fromEntries(
		Object.keys(rules.required).map((field) => [
			eligibilityKey(id, rules.version, field),
			"yes",
		]),
	);
}

test("school results respect class and state while keeping national routes", () => {
	const ids = (grade: number, state: string) =>
		findSchoolScholarships(grade, state).map((entry) => entry.templateId);
	expect(ids(11, "Tamil Nadu")).toEqual([
		"verified-ecss-school-v1",
		"verified-tn-bc-school-v1",
		depwd,
	]);
	expect(ids(11, "Kerala")).toContain("verified-kerala-v1");
	expect(ids(11, "Rajasthan")).toContain("verified-rj-sc-school-v1");
	expect(ids(9, "Uttar Pradesh")).toContain("verified-up-obc-school-v1");
	expect(ids(9, "Rajasthan")).not.toContain("verified-up-obc-school-v1");
	expect(ids(3, "Punjab")).toEqual(["verified-ecss-school-v1"]);
	expect(
		findScholarships("BSc nursing", "any", "Kerala").matches.some(
			(entry) => entry.templateId === "verified-kerala-v1",
		),
	).toBe(true);
	for (const id of new Set([
		...ids(8, ""),
		...ids(11, "Tamil Nadu"),
		...ids(11, "Kerala"),
		...ids(11, "Rajasthan"),
		...ids(9, "Uttar Pradesh"),
	])) {
		const template = verifiedTemplate(id);
		if (!template) throw Error("Missing verified journey");
		expect(library.parse([startVerified(template)])).toHaveLength(1);
	}
});

test("optional answers remain unknown and another scheme or old version cannot supply an answer", () => {
	const rules = eligibilityRules[depwd];
	if (!rules) throw Error("Missing rules");
	const disability = eligibilityKey(depwd, rules.version, "disability");
	const answers = yesAnswers(depwd);
	expect(checkScholarship(depwd, answers)).toBe("matches");
	expect(checkScholarship(depwd, { ...answers, [disability]: "no" })).toBe(
		"mismatch",
	);
	delete answers[disability];
	expect(checkScholarship(depwd, answers)).toBe("unknown");
	expect(
		normalizeScholarshipChecks({
			alerts: true,
			answers: {
				...answers,
				[eligibilityKey(depwd, "stale", "disability")]: "yes",
				[disability]: "unverified",
			},
		}),
	).toEqual({ alerts: true, answers });
	expect(checkScholarship("verified-rj-sc-school-v1", answers)).toBe("unknown");
});

test("new-match alerts require opt-in, every answer, and a newly opened reviewed window", () => {
	const answers = yesAnswers(depwd);
	const alerts = { alerts: true, answers };
	expect(
		currentMatchingScholarships(alerts, "2026-12-20").map(
			({ template }) => template.id,
		),
	).toEqual([depwd]);
	expect(currentMatchingScholarships(alerts, "2026-12-19")).toEqual([]);
	expect(currentMatchingScholarships(alerts, "2027-01-01")).toEqual([]);
	expect(
		currentMatchingScholarships({ ...alerts, alerts: false }, "2026-12-20"),
	).toEqual([]);
	expect(
		currentMatchingScholarships({ ...alerts, answers: {} }, "2026-12-20"),
	).toEqual([]);
});

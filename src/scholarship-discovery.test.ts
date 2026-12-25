import { expect, test } from "vitest";
import { library, startVerified } from "./engine";
import { findScholarships, scholarshipFit } from "./scholarship-discovery";
import { verifiedTemplate } from "./verified-journeys";
import {
	applicationStatus,
	indiaCalendarDay,
} from "./scholarship-availability";

test("Ishan Uday matches Northeast domicile and undergraduate study", () => {
	const id = "verified-ishan-uday-v1";
	const matches = (course: string, state: string) =>
		findScholarships(course, "any", state).matches.some(
			({ templateId }) => templateId === id,
		);
	for (const state of [
		"Arunachal Pradesh",
		"Assam",
		"Manipur",
		"Meghalaya",
		"Mizoram",
		"Nagaland",
		"Sikkim",
		"Tripura",
	]) {
		expect(matches("BSc agriculture", state)).toBe(true);
	}
	expect(matches("BSc agriculture", "Kerala")).toBe(false);
	expect(matches("BSc agriculture", "")).toBe(false);
	expect(matches("MSc agriculture", "Assam")).toBe(false);
	expect(matches("Diploma in computer science", "Assam")).toBe(false);
	expect(applicationStatus(id, "2026-12-31").key).toBe("open");
	expect(applicationStatus(id, "2027-01-01").key).toBe("closed");
	const template = verifiedTemplate(id);
	expect(template && library.parse([startVerified(template)])[0].id).toBe(id);
});

test("Rajasthan’s higher-study window applies only to the Rajasthan college route", () => {
	const id = "verified-rj-sc-college-v1";
	const ids = (state: string) =>
		findScholarships("BSc Nursing", "any", state).matches.map(
			({ templateId }) => templateId,
		);
	expect(ids("Rajasthan")).toContain(id);
	expect(ids("Punjab")).not.toContain(id);
	expect(ids("")).not.toContain(id);
	expect(applicationStatus(id, "2026-12-23")).toMatchObject({
		key: "open",
		url: "https://sje.rajasthan.gov.in/siteadmin/Uploads/202610281148279158.pdf",
	});
	expect(applicationStatus(id, "2027-01-01").key).toBe("closed");
	expect(applicationStatus("verified-rj-sc-school-v1", "2026-12-23").key).toBe(
		"confirm",
	);
	const template = verifiedTemplate(id);
	expect(template && library.parse([startVerified(template)])[0].id).toBe(id);
});

test("an English nursing goal returns public and private opportunities without technical-only awards", () => {
	const result = findScholarships("I want to study B.Sc. Nursing");
	expect(result.subject).toBe("Nursing");
	expect(result.level).toBe("undergraduate");
	expect(new Set(result.matches.map((item) => item.funding))).toEqual(
		new Set(["Government", "Private"]),
	);
	expect(result.matches.map((item) => item.templateId)).toEqual([
		"verified-csss-v1",
		"verified-hdfc-ecss-v1",
		"verified-reliance-ug-v1",
		"verified-depwd-postmatric-v1",
		"verified-azim-premji-v1",
		"verified-nec-merit-v1",
	]);
	expect(scholarshipFit(result.matches[1], "Nursing", result.level)).toContain(
		"explicitly lists nursing",
	);
});

test("course aliases and explicit levels exclude incompatible awards", () => {
	expect(
		findScholarships("Diploma in computer science").matches.map(
			(item) => item.templateId,
		),
	).toEqual([
		"verified-swanath-v1",
		"verified-hdfc-ecss-v1",
		"verified-pragati-v1",
		"verified-saksham-v1",
		"verified-jindal-v1",
		"verified-depwd-postmatric-v1",
		"verified-azim-premji-v1",
		"verified-nec-merit-v1",
		"verified-mahadbt-dte-ebc-v1",
		"verified-tata-pankh-v1",
	]);
	expect(
		findScholarships("I want to be a nurse", "postgraduate").matches.map(
			(item) => item.templateId,
		),
	).toEqual([
		"verified-hdfc-ecss-v1",
		"verified-ugc-pg-v1",
		"verified-depwd-postmatric-v1",
		"verified-nec-merit-v1",
	]);
	expect(findScholarships("ANM").level).toBe("diploma");
	expect(
		findScholarships("PhD in physics").matches.map((entry) => entry.templateId),
	).toEqual(["verified-nec-merit-v1"]);
	expect(
		findScholarships("I want to learn underwater welding").matches,
	).toEqual([]);
});

test("every offered government and private match opens a pinned, storable journey", () => {
	const opportunities = new Set([
		...findScholarships("engineering").matches,
		...findScholarships("MSc life sciences").matches,
		...findScholarships("BSc agriculture").matches,
	]);
	expect(opportunities.size).toBe(16);
	for (const entry of opportunities) {
		const template = verifiedTemplate(entry.templateId);
		expect(template?.sourceUrl).toMatch(/^https:/);
		if (!template) throw Error("Discovery result has no journey template");
		if (entry.templateId === "verified-azim-premji-v1") {
			expect(template.sourceReviewedOn).toBe("20 December 2026");
			expect(template.sha256).toBeUndefined();
		} else expect(template.sha256).toMatch(/^[a-f0-9]{64}$/);
		const journey = startVerified(template);
		expect(library.parse([journey])).toEqual([journey]);
		expect(journey.done).toEqual([]);
	}
});

test("the new guides keep agriculture, fresh intake, and dated evidence distinct", () => {
	const agriculture = findScholarships("BSc agricultural engineering");
	expect(agriculture.subject).toBe("Agriculture");
	expect(
		agriculture.matches.some(
			(entry) => entry.templateId === "verified-icar-nts-ug-v1",
		),
	).toBe(true);
	expect(
		findScholarships("MSc horticulture").matches.some(
			(entry) => entry.templateId === "verified-icar-nts-ug-v1",
		),
	).toBe(false);
	const icar = agriculture.matches.find(
		(entry) => entry.templateId === "verified-icar-nts-ug-v1",
	);
	expect(
		applicationStatus(
			"verified-icar-nts-ug-v1",
			"2026-12-20",
			icar?.windowPurpose,
		),
	).toMatchObject({ key: "paperwork", label: "Paperwork window open" });
	expect(
		applicationStatus("verified-azim-premji-v1", "2026-12-20"),
	).toMatchObject({
		key: "upcoming",
		detail: expect.stringContaining("10 January 2027"),
	});
	expect(applicationStatus("verified-azim-premji-v1", "2027-01-10").key).toBe(
		"confirm",
	);
});

test("targeted sources distinguish MBBS from pharmacy and PG life science from general science", () => {
	const ids = (query: string) =>
		findScholarships(query).matches.map((item) => item.templateId);
	expect(ids("MBBS")).toContain("verified-ffe-wsp-v1");
	expect(ids("pharmacy")).not.toContain("verified-ffe-wsp-v1");
	expect(ids("MSc life sciences")).toContain("verified-reliance-pg-v1");
	expect(ids("MSc physics")).not.toContain("verified-reliance-pg-v1");
});

test.each([
	{
		goal: "I want to do B.A. LL.B. after Class 12",
		subject: "Law",
		level: "undergraduate",
		includes: "verified-ffe-wsp-v1",
		excludes: "verified-reliance-pg-v1",
	},
	{
		goal: "M.E. in electrical",
		subject: "Engineering",
		level: "postgraduate",
		includes: "verified-reliance-pg-v1",
		excludes: "verified-ffe-wsp-v1",
	},
	{
		goal: "I’m doing a B.A. in Psychology",
		subject: "Arts and education",
		level: "undergraduate",
		includes: "verified-tata-pankh-v1",
		excludes: "verified-mahadbt-dte-ebc-v1",
	},
	{
		goal: "M.Sc. in Biotech",
		subject: "Life sciences",
		level: "postgraduate",
		includes: "verified-reliance-pg-v1",
		excludes: "verified-reliance-ug-v1",
	},
	{
		goal: "D.Pharm",
		subject: "Medicine",
		level: "diploma",
		includes: "verified-depwd-postmatric-v1",
		excludes: "verified-ffe-wsp-v1",
	},
])(
	"interprets the sample learner goal $goal",
	({ goal, subject, level, includes, excludes }) => {
		const result = findScholarships(goal);
		const ids = result.matches.map((entry) => entry.templateId);
		expect(result).toMatchObject({ subject, level });
		expect(ids).toContain(includes);
		expect(ids).not.toContain(excludes);
	},
);

test("regional routes and a deadline without a confirmed window remain distinct", () => {
	const ids = (query: string) =>
		findScholarships(query).matches.map((entry) => entry.templateId);
	expect(ids("BTech engineering")).toContain("verified-mahadbt-dte-ebc-v1");
	expect(ids("BTech engineering")).not.toContain("verified-tata-pankh-v1");
	expect(ids("BCom")).toContain("verified-tata-pankh-v1");
	expect(ids("BCom")).not.toContain("verified-mahadbt-dte-ebc-v1");
	expect(applicationStatus("verified-nec-merit-v1", "2026-12-20").key).toBe(
		"confirm",
	);
	expect(
		applicationStatus("verified-tata-pankh-v1", "2026-12-20"),
	).toMatchObject({
		key: "confirm",
		detail: expect.stringContaining("31 December 2026"),
	});
});

test("availability respects dated evidence, India midnight, and stale or missing confirmation", () => {
	const beforeMidnight = indiaCalendarDay(new Date("2026-12-31T18:29:59.000Z"));
	const afterMidnight = indiaCalendarDay(new Date("2026-12-31T18:30:00.000Z"));
	expect(applicationStatus("verified-pragati-v1", beforeMidnight).key).toBe(
		"open",
	);
	expect(applicationStatus("verified-pragati-v1", afterMidnight).key).toBe(
		"closed",
	);
	expect(applicationStatus("verified-hdfc-ecss-v1", "2026-12-19").key).toBe(
		"closed",
	);
	expect(applicationStatus("verified-jindal-v1", "2026-12-19").label).toBe(
		"Open year-round",
	);
	expect(applicationStatus("verified-jindal-v1", "2027-01-03").key).toBe(
		"confirm",
	);
	expect(applicationStatus("verified-ffe-wsp-v1", "2026-12-19").key).toBe(
		"confirm",
	);
});

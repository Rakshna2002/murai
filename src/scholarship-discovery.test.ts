import { expect, test } from "vitest";
import { library, startVerified } from "./engine";
import { findScholarships, scholarshipFit } from "./scholarship-discovery";
import { verifiedTemplate } from "./verified-journeys";
import {
	applicationStatus,
	indiaCalendarDay,
} from "./scholarship-availability";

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
	]);
	expect(
		findScholarships("I want to be a nurse", "postgraduate").matches.map(
			(item) => item.templateId,
		),
	).toEqual(["verified-hdfc-ecss-v1", "verified-ugc-pg-v1"]);
	expect(findScholarships("ANM").level).toBe("diploma");
	expect(findScholarships("PhD in physics").matches).toEqual([]);
	expect(
		findScholarships("I want to learn underwater welding").matches,
	).toEqual([]);
});

test("every offered government and private match opens a pinned, storable journey", () => {
	const opportunities = new Set([
		...findScholarships("engineering").matches,
		...findScholarships("MSc life sciences").matches,
	]);
	expect(opportunities.size).toBe(10);
	for (const entry of opportunities) {
		const template = verifiedTemplate(entry.templateId);
		expect(template?.sourceUrl).toMatch(/^https:/);
		expect(template?.sha256).toMatch(/^[a-f0-9]{64}$/);
		if (!template) throw Error("Discovery result has no journey template");
		const journey = startVerified(template);
		expect(library.parse([journey])).toEqual([journey]);
		expect(journey.done).toEqual([]);
	}
});

test("targeted sources distinguish MBBS from pharmacy and PG life science from general science", () => {
	const ids = (query: string) =>
		findScholarships(query).matches.map((item) => item.templateId);
	expect(ids("MBBS")).toContain("verified-ffe-wsp-v1");
	expect(ids("pharmacy")).not.toContain("verified-ffe-wsp-v1");
	expect(ids("MSc life sciences")).toContain("verified-reliance-pg-v1");
	expect(ids("MSc physics")).not.toContain("verified-reliance-pg-v1");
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

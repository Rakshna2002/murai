import { expect, test } from "vitest";
import { library, startVerified } from "./engine";
import { findScholarships, scholarshipFit } from "./scholarship-discovery";
import { verifiedTemplate } from "./verified-journeys";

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
	).toEqual(["verified-swanath-v1", "verified-hdfc-ecss-v1"]);
	expect(
		findScholarships("I want to be a nurse", "postgraduate").matches.map(
			(item) => item.templateId,
		),
	).toEqual(["verified-hdfc-ecss-v1"]);
	expect(findScholarships("ANM").level).toBe("diploma");
	expect(findScholarships("PhD in physics").matches).toEqual([]);
	expect(
		findScholarships("I want to learn underwater welding").matches,
	).toEqual([]);
});

test("every offered government and private match opens a pinned, storable journey", () => {
	const opportunities = findScholarships("engineering").matches;
	expect(opportunities).toHaveLength(4);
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

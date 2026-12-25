import { expect, test } from "vitest";
import { findScholarships } from "./scholarship-discovery";
import {
	currentFollowedScholarships,
	normalizeScholarshipFollows,
} from "./scholarship-follows";

const depwd = "verified-depwd-postmatric-v1";
const azim = "verified-azim-premji-v1";
const icar = "verified-icar-nts-ug-v1";

test("disability-related funding is source-specific and respects the course and study level match", () => {
	expect(
		findScholarships("BSc Nursing")
			.matches.filter(({ disabilityFunding }) => disabilityFunding)
			.map(({ templateId }) => templateId),
	).toEqual([depwd]);
	expect(
		findScholarships("BTech computer science")
			.matches.filter(({ disabilityFunding }) => disabilityFunding)
			.map(({ templateId }) => templateId),
	).toEqual(["verified-saksham-v1", depwd]);
	expect(
		findScholarships("PhD in physics").matches.some(
			({ disabilityFunding }) => disabilityFunding,
		),
	).toBe(false);
});

test("only known scholarship IDs are retained and award paperwork is excluded", () => {
	expect(
		normalizeScholarshipFollows([
			depwd,
			depwd,
			azim,
			icar,
			{ email: "ignored" },
			"verified-unknown-v1",
		]),
	).toEqual([depwd, azim]);
	expect(normalizeScholarshipFollows("invalid")).toEqual([]);
});

test("alerts distinguish verified opening windows from upcoming, stale and closed dates", () => {
	const status = (date: string) =>
		currentFollowedScholarships([azim, depwd, icar], date).map(
			({ template, status }) => [template.id, status.key],
		);
	expect(status("2026-12-20")).toEqual([
		[depwd, "open"],
		[azim, "upcoming"],
	]);
	expect(status("2027-01-10")).toEqual([
		[azim, "confirm"],
		[depwd, "closed"],
	]);
});

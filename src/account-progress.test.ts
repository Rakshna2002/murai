import { expect, test } from "vitest";
import {
	accountCopy,
	previewProgressRestore,
	progressToShare,
} from "./account-progress";
import { create, library, sample, startVerified, transition } from "./engine";
import { verifiedTemplate } from "./verified-journeys";

const id = "verified-csss-v1";
const revision = "e32f8750-8616-43d4-88d0-1b110008aec4";
const template = verifiedTemplate(id);
if (!template) throw Error("CSSS template unavailable");

test("account progress includes verified IDs and completion counts only", () => {
	const saved = {
		...transition(startVerified(template), 0),
		notes: { 0: "Private note" },
	};
	const custom = create(
		"Private process",
		[{ title: "Private step", ref: "Line 1", needs: [] }],
		"private",
	);
	expect(progressToShare([sample, saved, custom])).toEqual({ [id]: 1 });
	expect(
		accountCopy.safeParse({ revision, progress: { [id]: 99 } }).success,
	).toBe(false);
	expect(
		accountCopy.safeParse({ revision, progress: { "verified-unknown-v1": 1 } })
			.success,
	).toBe(false);
});

test("restore can be previewed, repeated, and applied without overwriting notes", () => {
	const original = [
		{ ...startVerified(template), notes: { 0: "Private note" } },
		sample,
	];
	const restored = previewProgressRestore(original, { [id]: 2 });
	expect(original[0].done).toEqual([]);
	expect(restored.changes).toMatchObject([{ id, before: 0, after: 2 }]);
	expect(library.parse(restored.journeys)[0]).toMatchObject({
		done: [0, 1],
		notes: { 0: "Private note" },
	});
	expect(
		previewProgressRestore(restored.journeys, { [id]: 2 }).changes,
	).toEqual([]);
	expect(previewProgressRestore([sample], { [id]: 1 }).changes).toMatchObject([
		{ before: null },
	]);
	const blocked = [{ ...startVerified(template), blocks: { 0: 0 } }];
	expect(previewProgressRestore(blocked, { [id]: 1 })).toEqual({
		journeys: blocked,
		changes: [],
		skipped: [template.name],
	});
});

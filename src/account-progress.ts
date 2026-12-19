import { z } from "zod";
import { type Journey, library, startVerified } from "./engine";
import { verifiedTemplate } from "./verified-journeys";

// Only a public, pinned template ID and the completed prefix can leave the device.
const snapshot = z
	.record(z.string().max(80), z.number().int().min(0).max(30))
	.refine((progress) => {
		const entries = Object.entries(progress);
		return (
			entries.length <= 50 &&
			entries.every(([id, completed]) => {
				const template = verifiedTemplate(id);
				return !!template && completed <= template.steps.length;
			})
		);
	});
export type AccountProgress = z.infer<typeof snapshot>;
export const accountCopy = z.strictObject({
	revision: z.uuid(),
	progress: snapshot.nullable(),
});
export type AccountCopy = z.infer<typeof accountCopy>;

export function progressToShare(list: Journey[]): AccountProgress {
	return snapshot.parse(
		Object.fromEntries(
			library
				.parse(list)
				.filter(({ id }) => !!verifiedTemplate(id))
				.map(({ id, done }) => [id, done.length]),
		),
	);
}

export function previewProgressRestore(
	list: Journey[],
	progress: AccountProgress,
) {
	const journeys = library.parse(list);
	const changes: {
		id: string;
		name: string;
		before: number | null;
		after: number;
	}[] = [];
	const skipped: string[] = [];
	for (const [id, completed] of Object.entries(snapshot.parse(progress))) {
		const template = verifiedTemplate(id);
		if (!template) throw Error("Unknown journey template");
		const index = journeys.findIndex((item) => item.id === id);
		const existing = journeys[index];
		if (existing?.done.length === completed) continue;
		const candidate = {
			...(existing ?? startVerified(template)),
			done: Array.from({ length: completed }, (_, step) => step),
		};
		if (
			(!existing && journeys.length >= 50) ||
			!library.safeParse([candidate]).success
		) {
			skipped.push(template.name);
			continue;
		}
		if (existing) journeys[index] = candidate;
		else journeys.push(candidate);
		changes.push({
			id,
			name: template.name,
			before: existing?.done.length ?? null,
			after: completed,
		});
	}
	return { journeys, changes, skipped };
}

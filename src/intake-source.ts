import { z } from "zod";

export const officialSources = [
	{
		label: "Nagaland Common Scholarship Portal · How to apply",
		url: "https://scholarship.nagaland.gov.in/how-to-apply",
		kind: "html",
	},
	{
		label: "National Scholarship Portal · OTR FAQ",
		url: "https://scholarships.gov.in/public/FAQ/OTR%20FAQ%20v1.4.pdf?v=1",
		kind: "pdf",
	},
] as const;
export function findOfficialSource(value: string) {
	return officialSources.find((source) => source.url === value.trim());
}

export const intakeSource = z.discriminatedUnion("kind", [
	z.object({
		kind: z.literal("pdf"),
		sha256: z.string().regex(/^[a-f0-9]{64}$/),
	}),
	z.object({
		kind: z.literal("official"),
		url: z
			.string()
			.refine((value) =>
				officialSources.some((source) => source.url === value),
			),
		sha256: z.string().regex(/^[a-f0-9]{64}$/),
		retrieved: z.iso.datetime(),
	}),
]);
export type IntakeSource = z.infer<typeof intakeSource>;
export type Excerpt = { label: string; text: string };
export type ImportedText = {
	source: IntakeSource;
	excerpts: Excerpt[];
	warning?: string;
};
export const excerptLimit = 2400;
export function excerptsFrom(parts: Excerpt[]): Excerpt[] {
	const excerpts: Excerpt[] = [];
	for (const part of parts) {
		const lines = part.text.split(/\r?\n/).flatMap((line) => {
			const words = line.trim().match(/\S{1,220}/gu) ?? [];
			const wrapped: string[] = [];
			for (const word of words) {
				const last = wrapped.at(-1);
				if (last && last.length + word.length + 1 <= 220)
					wrapped[wrapped.length - 1] = last + " " + word;
				else if (word.length <= 220) wrapped.push(word);
				else wrapped.push(...(word.match(/[\s\S]{1,220}/g) ?? []));
			}
			return wrapped;
		});
		let group: string[] = [];
		let length = 0;
		let section = 1;
		for (const line of lines) {
			if (
				group.length &&
				(length + line.length + 1 > excerptLimit || group.length === 24)
			) {
				excerpts.push({
					label: `${part.label} · Part ${section++}`,
					text: group.join("\n"),
				});
				group = [];
				length = 0;
			}
			group.push(line);
			length += line.length + 1;
		}
		if (group.length)
			excerpts.push({
				label: section === 1 ? part.label : `${part.label} · Part ${section}`,
				text: group.join("\n"),
			});
	}
	return excerpts;
}

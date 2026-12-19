import { z } from "zod";
import { categories, copy, steps, extras } from "./content";
import { intakeSource, type IntakeSource } from "./intake-source";
import { verifiedTemplate, type VerifiedTemplate } from "./verified-journeys";
const item = z.object({
	title: z.string().trim().min(1).max(220),
	ref: z.string().max(64),
	needs: z.array(z.number().int().nonnegative()).max(30),
});
export const journeyStepLimit = 30;
export const graph = z
	.array(item)
	.min(1)
	.max(journeyStepLimit)
	.refine((rows) =>
		rows.every(
			(r, i) =>
				r.ref.trim() &&
				r.needs.every((n) => n < i) &&
				new Set(r.needs).size === r.needs.length,
		),
	);
const journey = z.object({
	id: z.string().max(80),
	version: z.literal(1),
	name: z.string().trim().min(1).max(80),
	rows: graph,
	source: intakeSource.optional(),
	done: z.array(z.number().int()).max(30),
	checks: z.array(z.string()).max(100),
	notes: z.record(z.string(), z.string().max(1500)),
	blocks: z.record(
		z.string(),
		z
			.number()
			.int()
			.min(0)
			.max(categories.length - 1),
	),
	answers: z.array(z.enum(["Yes", "No", "Unsure"])).length(2),
});
export type Journey = z.infer<typeof journey>;
export function create(
	name: string,
	rows: z.infer<typeof graph>,
	id: string = crypto.randomUUID(),
	source?: IntakeSource,
): Journey {
	return journey.parse({
		id,
		name,
		version: 1,
		rows,
		...(source ? { source } : {}),
		done: [],
		checks: [],
		notes: {},
		blocks: {},
		answers: ["Unsure", "Unsure"],
	});
}
export const sample = create(
	"PM-USP Scholarship",
	steps.map(([title, , ref], i) => ({ title, ref, needs: i ? [i - 1] : [] })),
	"sample",
);
sample.done = [0, 1];
sample.checks = ["0.0", "0.1", "1.0", "1.1"];

function verifiedRows(template: VerifiedTemplate) {
	return template.steps.map(({ title, ref }, index) => ({
		title,
		ref,
		needs: index ? [index - 1] : [],
	}));
}

export function startVerified(template: VerifiedTemplate) {
	return create(template.name, verifiedRows(template), template.id);
}

function matchesTemplate(j: Journey) {
	if (j.id === "sample") {
		return (
			j.name === sample.name &&
			JSON.stringify(j.rows) === JSON.stringify(sample.rows)
		);
	}
	if (!j.id.startsWith("verified-")) return true;
	const template = verifiedTemplate(j.id);
	return (
		!!template &&
		!j.source &&
		j.name === template.name &&
		JSON.stringify(j.rows) === JSON.stringify(verifiedRows(template))
	);
}

export function tasks(j: Journey, i: number): string[] {
	if (j.id !== "sample") return [];
	return [
		...steps[i][3],
		...(i === 2 ? extras.map((t, n) => (j.answers[n] === "Yes" ? t : "")) : []),
	];
}
export const open = (j: Journey, i: number) =>
	j.rows[i].needs.every((n) => j.done.includes(n));
export function ready(j: Journey, i: number) {
	return (
		open(j, i) &&
		j.blocks[i] === undefined &&
		!(j.id === "sample" && i === 2 && j.answers.includes("Unsure")) &&
		tasks(j, i).every((t, n) => !t || j.checks.includes(i + "." + n))
	);
}
export function transition(j: Journey, i: number) {
	if (!j.rows[i]) return j;
	if (!j.done.includes(i))
		return ready(j, i) ? { ...j, done: [...j.done, i] } : j;
	const removed = new Set([i]);
	j.rows.forEach((row, k) => {
		if (row.needs.some((n) => removed.has(n))) removed.add(k);
	});
	return { ...j, done: j.done.filter((n) => !removed.has(n)) };
}
export const library = z
	.array(journey)
	.max(50)
	.refine(
		(list) =>
			new Set(list.map((j) => j.id)).size === list.length &&
			list.every(
				(j) =>
					matchesTemplate(j) &&
					new Set(j.done).size === j.done.length &&
					j.done.every((i) => !!j.rows[i] && ready(j, i)),
			),
	);
export function parse(raw: string) {
	const lines = raw.split(/\r?\n/);
	let omitted = 0;
	const rows: z.infer<typeof graph> = [];
	lines.forEach((line, i) => {
		const title = line.match(/^\s*\d+[.)]\s+(.+)/)?.[1].trim();
		if (!title || title.length > 220 || rows.length >= 30) {
			if (line.trim()) omitted++;
			return;
		}
		rows.push({
			title,
			ref: "Line " + (i + 1),
			needs: rows.length ? [rows.length - 1] : [],
		});
	});
	return { rows, omitted };
}
export function suggest(text: string) {
	const matches = [
		/prerequisite|missing step/,
		/eligible|eligibility/,
		/certificate|document|mark sheet/,
		/portal|upload|error/,
		/deadline|too late/,
		/waiting|delay|no response/,
		/unclear|understand/,
		/^$/,
		/wrong (college|institution|institute)/,
		/reject/,
		/defective/,
		/forgot.*otr/,
	]
		.map((r, i) => (r.test(text.toLowerCase()) ? i : -1))
		.filter((n) => n >= 0);
	return matches.length === 1 ? matches[0] : 7;
}
export function advice(j: Journey, i: number, k: number) {
	if (j.id !== "sample") {
		const recovery = verifiedTemplate(j.id)?.steps[i]?.recovery;
		return recovery?.category === k ? recovery.detail : copy.unknown;
	}
	if (k === 8)
		return "Q18 · The archived FAQ rules out correcting an incorrect institution after final submission. No correction route is documented here.";
	if (k === 9)
		return "Q32 · Rejection ends this application under these rules. No resubmission route is supported here.";
	if (k === 10 && i === 5)
		return "Q18, Q20 and Q32 · Only for a status marked defective by the verifier. Check the flagged error, correct permitted fields and resubmit within the applicable window. This excludes a wrong institution after submission and OTR personal details.";
	if (k === 11 && i === 1)
		return "Q13 · Use the forgotten OTR option on the official portal with the identity information used during registration. Never enter it here.";
	if (k === 2 && i === 2)
		return "Q19 · Review the document list with your institute nodal officer. This FAQ gives no substitute or waiver for a missing required document.";
	return copy.unknown;
}

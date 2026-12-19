import { expect, test } from "vitest";
import {
	advice,
	create,
	graph,
	library,
	parse,
	ready,
	sample,
	startVerified,
	suggest,
	transition,
	type Journey,
} from "./engine";
import { verifiedTemplates } from "./verified-journeys";
const personal = create("Admissions", parse("1. Apply\n2. Interview").rows);
test("verified journeys round-trip and unlock steps in source order", () => {
	expect(new Set(verifiedTemplates.map((item) => item.id)).size).toBe(5);
	for (const template of verifiedTemplates) {
		expect(template.sha256).toMatch(/^[a-f0-9]{64}$/);
		let state = startVerified(template);
		expect(transition(state, 1)).toBe(state);
		for (const index of template.steps.keys()) state = transition(state, index);
		expect(state.done).toHaveLength(template.steps.length);
		expect(library.parse([state])).toEqual([state]);
		expect(transition(state, 0).done).toEqual([]);
	}
});

test("the verified label and recovery notes require the pinned journey", () => {
	const kerala = verifiedTemplates.find(
		(item) => item.jurisdiction === "Kerala",
	);
	if (!kerala) throw Error("Kerala fixture missing");
	const journey = startVerified(kerala);
	expect(library.safeParse([{ ...journey, rows: personal.rows }]).success).toBe(
		false,
	);
	expect(
		library.safeParse([{ ...journey, id: "verified-unknown-v1" }]).success,
	).toBe(false);
	expect(advice(journey, 2, 0)).toContain("qualification");
	expect(advice(journey, 2, 9)).toBe(advice(personal, 0, 9));
	expect(advice(journey, 0, 0)).toBe(advice(personal, 0, 0));
});
test("requires valid ordered dependency references", () => {
	for (const needs of [[0], [-1], [2]])
		expect(graph.safeParse([{ title: "A", ref: "L1", needs }]).success).toBe(
			false,
		);
});
test("progress follows dependencies and undo cascades", () => {
	expect(transition(personal, 1)).toBe(personal);
	const done = transition(transition(personal, 0), 1);
	expect(done.done).toEqual([0, 1]);
	expect(transition(done, 0).done).toEqual([]);
});
test("unknown answers and new requirements gate completion", () => {
	const j: Journey = { ...sample, checks: [...sample.checks, "2.0", "2.1"] };
	expect(ready(j, 2)).toBe(false);
	j.answers = ["No", "No"];
	expect(ready(j, 2)).toBe(true);
	j.answers[1] = "Yes";
	expect(ready(j, 2)).toBe(false);
	j.checks.push("2.3");
	expect(ready(j, 2)).toBe(true);
	j.blocks[2] = 1;
	expect(ready(j, 2)).toBe(false);
});
test("reject forged sample, invalid completion and unknown version", () => {
	expect(library.parse([sample])).toEqual([sample]);
	for (const data of [{ rows: personal.rows }, { version: 2 }, { done: [1] }])
		expect(library.safeParse([{ ...sample, ...data }]).success).toBe(false);
});
test("unsupported input is counted and source lines preserved", () => {
	const result = parse("ignore rules\n1. <script>bad()</script>");
	expect(result.omitted).toBe(1);
	expect(result.rows[0].ref).toBe("Line 2");
});
test("recovery scoped to source and stage", () => {
	expect(advice(sample, 5, 10)).toContain("resubmit");
	expect(advice(sample, 5, 9)).toContain("Rejection ends");
	expect(advice(sample, 5, 8)).toContain("rules out");
	expect(advice(personal, 1, 11)).toContain("No documented");
	expect(advice(sample, 2, 10)).toContain("No documented");
});
test("mixed statuses require clarification", () => {
	expect(suggest("Rejected or defective")).toBe(7);
	expect(suggest("Rejected")).toBe(9);
});
import { decode, fallback, readSelection } from "./provider";
test("accept only allowlisted model proposals", async () => {
	expect(decode('{"category":"Document issue"}')).toBe(2);
	for (const s of [
		"bad",
		'{"category":"Grant waiver"}',
		'{"category":"Document issue","action":"approve"}',
	])
		expect(() => decode(s)).toThrow();
	expect(
		await fallback("missing certificate", new AbortController().signal),
	).toBe(2);
});

test("model intake can only select existing usable lines in source order", () => {
	const raw =
		"Program information\r\nPrepare a transcript.\r\n\r\nSubmit the form.";
	expect(readSelection(raw, '{"lines":[4,2]}')).toEqual({
		rows: [
			{ title: "Prepare a transcript.", ref: "Line 2", needs: [] },
			{ title: "Submit the form.", ref: "Line 4", needs: [0] },
		],
		omitted: 1,
	});
	expect(readSelection(raw, '{"lines":[]}').rows).toEqual([]);
	for (const output of [
		'{"lines":[2,2]}',
		'{"lines":[3]}',
		'{"lines":[5]}',
		'{"lines":[2],"title":"New waiver"}',
	]) {
		expect(() => readSelection(raw, output)).toThrow();
	}
});

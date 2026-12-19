import { createHash } from "node:crypto";
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "parse5";
import { fetchOfficialSnapshot, htmlText } from "../server/official-intake.ts";
import { nspTitles, sources } from "./scholarship-sources.mjs";

const statusFile = new URL("../data/scholarship-status.json", import.meta.url);
const observationsFile = new URL(
	"../data/scholarship-source-observations.json",
	import.meta.url,
);
const sortKeys = (object) =>
	Object.fromEntries(
		Object.entries(object).sort(([left], [right]) =>
			left.localeCompare(right, "en"),
		),
	);
const clean = (value) => value.replace(/\s+/g, " ").trim();
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const normalizeTitle = (title) =>
	title
		.toLowerCase()
		.replace(/\s*\((merit|welfare) based scheme\)\s*$/i, "")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();

function* nodes(root) {
	const stack = [root];
	while (stack.length) {
		const node = stack.pop();
		yield node;
		for (const child of [...(node.childNodes ?? [])].reverse())
			stack.push(child);
	}
}

function nodeText(node) {
	return clean(Array.from(nodes(node), (item) => item.value ?? "").join(" "));
}

function isoDay(value) {
	if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) return;
	const iso = value.split("-").reverse().join("-");
	const date = new Date(iso);
	if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso)
		return iso;
}

export function readNspListings(html) {
	const document = parse(html);
	const rows = {};
	for (const heading of nodes(document)) {
		if (heading.tagName !== "h6") continue;
		const title = normalizeTitle(nodeText(heading));
		const fields =
			heading.parentNode?.childNodes
				.filter((node) => node.tagName === "span")
				.map(nodeText) ?? [];
		const dates = fields
			.map((value) =>
				/^Student Application (Open till|Closed on)\s*:\s*(\d{2}-\d{2}-\d{4})$/i.exec(
					value,
				),
			)
			.filter(Boolean);
		if (!title || !dates.length) continue;
		const opening = fields
			.map((value) =>
				/^Scheme Open from\s*:\s*(\d{2}-\d{2}-\d{4})$/i.exec(value),
			)
			.filter(Boolean);
		const starts = opening.length === 1 ? isoDay(opening[0][1]) : undefined;
		const ends = dates.length === 1 ? isoDay(dates[0][2]) : undefined;
		const state =
			dates.length === 1
				? dates[0][1].toLowerCase().startsWith("open")
					? "open"
					: "closed"
				: "unconfirmed";
		rows[title] =
			Object.hasOwn(rows, title) || !ends || (starts && starts > ends)
				? { state: "unconfirmed" }
				: { state, ...(starts ? { starts } : {}), ends };
	}
	return sortKeys(rows);
}

function snapshot(id, source, body) {
	if (source.kind === "pdf") {
		if (body.subarray(0, 5).toString() !== "%PDF-") throw Error("Not a PDF");
		return { sha256: digest(body) };
	}
	const html = body.toString("utf8");
	const text = htmlText(html);
	if (text.length < 120) throw Error("No usable source text");
	const links = [];
	for (const node of nodes(parse(html))) {
		if (node.tagName !== "a") continue;
		const href = node.attrs.find(
			(attribute) => attribute.name === "href",
		)?.value;
		if (href) {
			try {
				const url = new URL(href, source.url);
				if (url.protocol === "https:" && !url.username && !url.password)
					links.push(
						url.origin +
							(id === "jindal" && url.pathname.startsWith("/app/")
								? "/app/"
								: url.pathname.split(";")[0]),
					);
			} catch {
				/* Omit invalid links. */
			}
		}
	}
	const result = {
		sha256: digest(JSON.stringify([text, [...new Set(links)].sort()])),
	};
	if (id === "nsp") {
		result.schemes = readNspListings(html);
		if (!Object.keys(result.schemes).length)
			throw Error("No dated NSP listings");
	}
	if (id === "jindal") {
		result.rolling =
			/there isn[’']t a fixed deadline.{0,110}throughout the academic year/i.test(
				clean(text),
			);
	}
	return result;
}

function sameWindow(left, right) {
	return (
		left?.state === right?.state &&
		left?.starts === right?.starts &&
		left?.ends === right?.ends
	);
}

const reviewInterval = 7 * 86400000;
function propose(status, id, update, today) {
	const previous = status[id];
	const { reviewedOn, ...priorEvidence } = previous ?? {};
	const same = JSON.stringify(priorEvidence) === JSON.stringify(update);
	if (reviewedOn && today < reviewedOn) return;
	if (
		same &&
		((!update.ends &&
			Date.parse(today) - Date.parse(reviewedOn) < reviewInterval) ||
			(update.ends &&
				(today > update.ends ||
					Date.parse(today) - Date.parse(reviewedOn) < reviewInterval)))
	)
		return;
	status[id] = { ...update, reviewedOn: today };
}

export async function monitor({ observations, status, today, retrieve }) {
	const nextObservations = { ...observations };
	const nextStatus = { ...status };
	const changes = [];
	const failures = [];
	const reviewNeeded = [];
	for (const [id, source] of Object.entries(sources)) {
		try {
			const observed = snapshot(id, source, await retrieve(id, source));
			if (JSON.stringify(observed) !== JSON.stringify(observations[id])) {
				const old = observations[id]?.schemes ?? {};
				const added = Object.keys(observed.schemes ?? {}).filter(
					(title) => !Object.hasOwn(old, title),
				).length;
				changes.push({ id, added, url: source.url });
				nextObservations[id] = observed;
			}
			if (id === "nsp") {
				for (const [template, titles] of Object.entries(nspTitles)) {
					const rows = titles.map((title) => observed.schemes[title]);
					const [first] = rows;
					if (
						!first?.starts ||
						!first.ends ||
						!rows.every((row) => sameWindow(row, first)) ||
						(first.state === "closed" && today <= first.ends) ||
						(first.state === "open" && today > first.ends)
					) {
						reviewNeeded.push(template);
						continue;
					}
					propose(
						nextStatus,
						template,
						{
							kind: "window",
							starts: first.starts,
							ends: first.ends,
							url: source.url,
						},
						today,
					);
				}
			} else if (id === "jindal") {
				if (observed.rolling) {
					propose(
						nextStatus,
						"verified-jindal-v1",
						{ kind: "rolling", url: source.url },
						today,
					);
				} else reviewNeeded.push("verified-jindal-v1");
			}
		} catch {
			failures.push({ id, url: source.url });
		}
	}
	return {
		observations: sortKeys(nextObservations),
		status: nextStatus,
		changes,
		failures,
		reviewNeeded,
	};
}

const json = (value) => JSON.stringify(value, null, "\t") + "\n";
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
export async function run(args) {
	const fixtureIndex = args.indexOf("--fixtures");
	const fixturePath = fixtureIndex === -1 ? undefined : args[fixtureIndex + 1];
	const today = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Kolkata",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format();
	const observations = await readJson(observationsFile);
	const status = await readJson(statusFile);
	const retrieve = fixturePath
		? (id) => readFile(join(fixturePath, id))
		: async (_id, source) =>
				(await fetchOfficialSnapshot(source, AbortSignal.timeout(12000))).body;
	const result = await monitor({ observations, status, today, retrieve });
	const statusChanges = Object.keys(result.status).filter(
		(id) => json(result.status[id]) !== json(status[id]),
	);
	const lines = [
		`## Scholarship source check · ${today}`,
		"",
		`- Sources checked successfully: ${Object.keys(sources).length - result.failures.length}/${Object.keys(sources).length}`,
		`- Changed sources: ${result.changes.length}`,
		...result.changes.map(
			({ id, added, url }) =>
				`  - [${id}](${url})${added ? ` · ${added} newly observed listings` : ""}`,
		),
		`- Proposed availability changes: ${statusChanges.join(", ") || "none"}`,
		`- Listings requiring manual date review: ${result.reviewNeeded.join(", ") || "none"}`,
		`- Unavailable sources: ${result.failures.length ? result.failures.map(({ id, url }) => `[${id}](${url})`).join(", ") : "none"}`,
	];
	const summary = lines.join("\n") + "\n";
	process.stdout.write(summary);
	if (process.env.GITHUB_STEP_SUMMARY)
		await appendFile(process.env.GITHUB_STEP_SUMMARY, summary, "utf8");
	if (result.failures.length === Object.keys(sources).length)
		throw Error("Every source check failed");
	if (args.includes("--write")) {
		if (json(result.observations) !== json(observations))
			await writeFile(observationsFile, json(result.observations));
		if (statusChanges.length) await writeFile(statusFile, json(result.status));
	}
}
if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	await run(process.argv.slice(2));
}

import { createHash } from "node:crypto";
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { parse } from "parse5";
import {
	fetchOfficialSnapshot,
	htmlText,
	OfficialSourceError,
} from "../server/official-intake.ts";
import {
	nspTitles,
	reviewNames,
	schoolSourceIds,
	sources,
} from "./scholarship-sources.mjs";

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
		if (body.subarray(0, 5).toString() !== "%PDF-")
			throw new OfficialSourceError("Not a PDF");
		return { sha256: digest(body) };
	}
	const html = body.toString("utf8");
	const text = htmlText(html, source.includeFormContent);
	if (text.length < 120) throw new OfficialSourceError("No usable source text");
	if (source.expectedText && !clean(text).includes(source.expectedText))
		throw new OfficialSourceError("Expected scheme text missing");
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
			throw new OfficialSourceError("No dated NSP listings");
	}
	if (id === "jindal") {
		result.rolling =
			/there isn[’']t a fixed deadline.{0,110}throughout the academic year/i.test(
				clean(text),
			);
	}
	return result;
}

function failureReason(error) {
	if (error instanceof OfficialSourceError) return error.message;
	switch (error?.code) {
		case "ABORT_ERR":
		case "ETIMEDOUT":
			return "Request timed out";
		case "ENOTFOUND":
		case "EAI_AGAIN":
			return "DNS lookup failed";
		case "UNABLE_TO_VERIFY_LEAF_SIGNATURE":
		case "CERT_HAS_EXPIRED":
		case "ERR_TLS_CERT_ALTNAME_INVALID":
			return "TLS certificate verification failed";
		default:
			return "Source unavailable";
	}
}

function schoolSourceResults(result) {
	return schoolSourceIds.map((id) => {
		const fallback = result.fallbacks.find((item) => item.id === id);
		return {
			id,
			state: result.checked.includes(id)
				? "primary"
				: fallback?.limited
					? "partial evidence"
					: fallback
						? "alternate"
						: "unavailable",
		};
	});
}

function sameWindow(left, right) {
	return (
		left?.state === right?.state &&
		left?.starts === right?.starts &&
		left?.ends === right?.ends
	);
}

function compareNspListings(prior, next) {
	const added = Object.keys(next).filter(
		(title) => !Object.hasOwn(prior, title),
	);
	const removed = Object.keys(prior).filter(
		(title) => !Object.hasOwn(next, title),
	);
	const changed = Object.keys(next).filter(
		(title) =>
			Object.hasOwn(prior, title) && !sameWindow(prior[title], next[title]),
	);
	return { added, removed, changed };
}

function windowIssue(rows, today) {
	const [first] = rows;
	if (rows.some((row) => !row?.starts || !row.ends))
		return "Missing or ambiguous student application date";
	if (!rows.every((row) => sameWindow(row, first)))
		return "Degree and diploma windows disagree";
	if (
		(first.state === "closed" && today <= first.ends) ||
		(first.state === "open" && today > first.ends)
	)
		return "Published status disagrees with its deadline";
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

export async function monitor({
	observations,
	status,
	today,
	retrieve,
	registry = sources,
}) {
	const nextObservations = { ...observations };
	const nextStatus = { ...status };
	const changes = [];
	const failures = [];
	const fallbacks = [];
	const checked = [];
	const reviewNeeded = [];
	for (const [id, source] of Object.entries(registry)) {
		try {
			const observed = snapshot(id, source, await retrieve(id, source));
			const { fallback, ...prior } = observations[id] ?? {};
			checked.push(id);
			if (JSON.stringify(observed) !== JSON.stringify(prior)) {
				const listings = observed.schemes
					? compareNspListings(
							observations[id]?.schemes ?? {},
							observed.schemes,
						)
					: undefined;
				changes.push({ id, listings, url: source.url });
				nextObservations[id] = {
					...observed,
					...(fallback ? { fallback } : {}),
				};
			}
			if (id === "nsp") {
				for (const [template, titles] of Object.entries(nspTitles)) {
					const rows = titles.map((title) => observed.schemes[title]);
					const issue = windowIssue(rows, today);
					if (issue) {
						reviewNeeded.push({ id: template, issue, url: source.url });
						continue;
					}
					const [first] = rows;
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
				} else {
					reviewNeeded.push({
						id: "verified-jindal-v1",
						issue: "Rolling intake language could not be confirmed",
						url: source.url,
					});
				}
			}
		} catch (error) {
			const reason = failureReason(error);
			const alternate = source.fallback;
			if (alternate) {
				try {
					const observed = snapshot(
						id,
						alternate,
						await retrieve(id, alternate),
					);
					const fallback = { url: alternate.url, ...observed };
					const prior = observations[id] ?? {};
					fallbacks.push({
						id,
						url: alternate.url,
						primary: source.url,
						scope: alternate.scope,
						limited: alternate.limited === true,
						reason,
					});
					if (alternate.limited) {
						reviewNeeded.push({ id, url: source.url, issue: alternate.scope });
					}
					if (JSON.stringify(fallback) !== JSON.stringify(prior.fallback)) {
						changes.push({ id, url: alternate.url });
						nextObservations[id] = { ...prior, fallback };
					}
					continue;
				} catch (alternateError) {
					failures.push({
						id,
						url: source.url,
						reason,
						alternateReason: failureReason(alternateError),
					});
					continue;
				}
			}
			failures.push({ id, url: source.url, reason });
		}
	}
	return {
		observations: sortKeys(nextObservations),
		status: nextStatus,
		changes,
		failures,
		fallbacks,
		checked,
		totalSources: Object.keys(registry).length,
		reviewNeeded,
	};
}

const json = (value) => JSON.stringify(value, null, "\t") + "\n";
function statusChanges(prior, proposed) {
	return Object.keys(proposed).filter(
		(id) => json(proposed[id]) !== json(prior[id]),
	);
}

const maxReportedListings = 12;
function showListingNames(label, names) {
	if (!names.length) return [];
	const list = names.slice(0, maxReportedListings).map((name) =>
		// Provider text is untrusted. Use only the normalized title characters.
		name
			.replace(/[^a-z0-9 ]/gi, " ")
			.trim()
			.slice(0, 140),
	);
	return [
		`  - ${label} (${names.length})`,
		...list.map((name) => `    - ${name || "Unnamed listing"}`),
		...(names.length > list.length
			? ["    - See the observations diff for the full list."]
			: []),
	];
}

function describeStatus(record) {
	if (!record) return "No reviewed record";
	const window =
		record.kind === "rolling"
			? "Rolling intake"
			: record.kind === "window"
				? `${record.starts} through ${record.ends}`
				: `Deadline ${record.ends}`;
	return `${window} · checked ${record.reviewedOn}`;
}

export function formatReviewReport(today, priorStatus, result) {
	const modified = statusChanges(priorStatus, result.status);
	const partial = result.fallbacks.filter(({ limited }) => limited).length;
	const reached = result.totalSources - result.failures.length;
	const lines = [
		`## Scholarship source check · ${today}`,
		"",
		`- Sources reached: ${reached}/${result.totalSources}`,
		`- Sources with full evidence for this check: ${reached - partial}/${result.totalSources}`,
		`- Sources with partial evidence: ${partial}`,
		`- Changed sources: ${result.changes.length}`,
		`- Proposed availability changes: ${modified.length}`,
		"",
		"### School and returning learner sources",
		"",
		...schoolSourceResults(result).map(
			({ id, state }) => `- [${id}](${sources[id].url}) · ${state}`,
		),
		"",
		"### Official alternates used",
		"",
		...(result.fallbacks.length
			? result.fallbacks.map(
					({ id, url, primary, scope, reason }) =>
						`- [${id}](${url}) · [Primary source](${primary}) could not be read (${reason}). ${scope}`,
				)
			: ["None."]),
		"",
		"### Availability to review",
		"",
		...(modified.length
			? modified.map((id) => {
					const proposed = result.status[id];
					return `- **${reviewNames[id] ?? id}** · ${describeStatus(priorStatus[id])} → ${describeStatus(proposed)} · [Official source](${proposed.url})`;
				})
			: ["None."]),
		"",
		"### Source and listing changes",
		"",
		...(result.changes.length
			? result.changes.flatMap(({ id, listings, url }) => [
					`- [${id}](${url})`,
					...(listings
						? [
								...showListingNames("Newly observed", listings.added),
								...showListingNames("No longer observed", listings.removed),
								...showListingNames(
									"Application dates or status changed",
									listings.changed,
								),
							]
						: []),
				])
			: ["None."]),
		"",
		"### Manual checks",
		"",
		...(result.reviewNeeded.length || result.failures.length
			? [
					...result.reviewNeeded.map(
						({ id, issue, url }) =>
							`- **${reviewNames[id] ?? id}** · ${issue} · [Official source](${url})`,
					),
					...result.failures.map(
						({ id, url, reason, alternateReason }) =>
							`- [${id}](${url}) · ${reason}.${alternateReason ? ` Alternate: ${alternateReason}.` : ""} Prior evidence retained.`,
					),
				]
			: ["None."]),
	];
	return lines.join("\n") + "\n";
}

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
async function retrieveOfficial(_id, source) {
	const request = async () =>
		(
			await fetchOfficialSnapshot(
				source,
				AbortSignal.timeout(source.timeoutMs ?? 12_000),
			)
		).body;
	try {
		return await request();
	} catch (error) {
		if (
			!source.retryTransient ||
			!["ABORT_ERR", "ECONNRESET", "ETIMEDOUT", "EAI_AGAIN"].includes(
				error?.code,
			)
		)
			throw error;
		await delay(1000);
		return request();
	}
}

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
		: retrieveOfficial;
	const schoolOnly = args.includes("--require-school-sources");
	if (schoolOnly && args.includes("--write"))
		throw Error("School-source verification is read-only");
	const registry = schoolOnly
		? Object.fromEntries(schoolSourceIds.map((id) => [id, sources[id]]))
		: sources;
	const result = await monitor({
		observations,
		status,
		today,
		retrieve,
		registry,
	});
	const summary = formatReviewReport(today, status, result);
	process.stdout.write(summary);
	if (process.env.GITHUB_STEP_SUMMARY)
		await appendFile(process.env.GITHUB_STEP_SUMMARY, summary, "utf8");
	if (result.failures.length === result.totalSources)
		throw Error("Every source check failed");
	if (
		schoolOnly &&
		schoolSourceResults(result).some(({ state }) => state === "unavailable")
	)
		throw Error(
			"One or more school or returning learner sources are unavailable",
		);
	if (args.includes("--write")) {
		if (json(result.observations) !== json(observations))
			await writeFile(observationsFile, json(result.observations));
		if (statusChanges(status, result.status).length)
			await writeFile(statusFile, json(result.status));
	}
}
if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	await run(process.argv.slice(2));
}

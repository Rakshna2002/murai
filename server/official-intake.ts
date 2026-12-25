import { createHash } from "node:crypto";
import { lookup } from "node:dns";
import { get } from "node:https";
import type { IncomingMessage, ServerResponse } from "node:http";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import ipaddr from "ipaddr.js";
import { findOfficialSource } from "../src/intake-source.ts";

const maxHtml = 512 * 1024;
const maxPdf = 8 * 1024 * 1024;
const hidden = new Set([
	"script",
	"style",
	"noscript",
	"template",
	"nav",
	"footer",
	"header",
	"svg",
	"form",
	"button",
	"iframe",
	"aside",
]);
const blocks = new Set([
	"p",
	"li",
	"br",
	"h1",
	"h2",
	"h3",
	"h4",
	"section",
	"article",
	"div",
	"tr",
	"td",
]);
type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;
export function htmlText(html: string, includeFormContent = false) {
	const document = parse(html, { scriptingEnabled: false });
	const stack: Node[] = [document];
	let root: Node | undefined;
	while (stack.length) {
		const node = stack.pop();
		if (!node) break;
		if ("tagName" in node && node.tagName === "main") {
			root = node;
			break;
		}
		if ("tagName" in node && node.tagName === "body") root ??= node;
		if ("childNodes" in node)
			for (const child of node.childNodes) stack.push(child);
	}
	if (!root) return "";
	const walk: (Node | null)[] = [root];
	const text: string[] = [];
	while (walk.length) {
		const node = walk.pop();
		if (node === null) {
			text.push("\n");
			continue;
		}
		if (!node) break;
		if ("value" in node) text.push(node.value);
		if (!("childNodes" in node)) continue;
		if ("tagName" in node) {
			const { tagName, attrs } = node as Element;
			if (
				(hidden.has(tagName) && !(includeFormContent && tagName === "form")) ||
				attrs.some(
					({ name, value }) =>
						name === "hidden" || (name === "aria-hidden" && value === "true"),
				)
			)
				continue;
			if (blocks.has(tagName)) {
				text.push("\n");
				walk.push(null);
			}
		}
		for (let i = node.childNodes.length - 1; i >= 0; i--)
			walk.push(node.childNodes[i]);
	}
	return text
		.join("")
		.replace(/[^\S\n]+/g, " ")
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean)
		.join("\n");
}

export function isPublicIPv4(address: string) {
	return (
		ipaddr.IPv4.isValidFourPartDecimal(address) &&
		ipaddr.IPv4.parse(address).range() === "unicast"
	);
}

export function getOfficial(value: string, signal: AbortSignal) {
	const approved = findOfficialSource(value);
	if (!approved) throw Error("Unsupported official source");
	return fetchOfficialSnapshot(approved, signal);
}

export class OfficialSourceError extends Error {}

export function fetchOfficialSnapshot(
	approved: { url: string; kind: "html" | "pdf" },
	signal: AbortSignal,
) {
	const target = new URL(approved.url);
	if (
		target.protocol !== "https:" ||
		target.username ||
		target.password ||
		target.port
	)
		throw Error("Expected a public HTTPS source");
	const limit = approved.kind === "pdf" ? maxPdf : maxHtml;
	return new Promise<{ body: Buffer; hash: string; kind: "html" | "pdf" }>(
		(resolve, reject) => {
			const request = get(
				target,
				{
					agent: false,
					family: 4,
					signal,
					headers: {
						Accept: approved.kind === "pdf" ? "application/pdf" : "text/html",
						"Accept-Encoding": "identity",
						"User-Agent":
							"Murai/1.0 (user-requested public instruction preview)",
					},
					lookup(hostname, _options, callback) {
						lookup(hostname, { family: 4, all: true }, (error, addresses) => {
							if (
								error ||
								!addresses.length ||
								addresses.some(({ address }) => !isPublicIPv4(address))
							) {
								callback(
									error ?? Error("Source has no verified public address"),
									"",
									4,
								);
								return;
							}
							callback(null, addresses[0].address, 4);
						});
					},
				},
				(response) => {
					const type = response.headers["content-type"]
						?.split(";")[0]
						?.trim()
						.toLowerCase();
					const expected =
						approved.kind === "pdf" ? "application/pdf" : "text/html";
					const refusal =
						response.statusCode !== 200
							? `HTTP ${response.statusCode ?? "unknown"}`
							: type !== expected
								? "Unexpected content type"
								: response.headers["content-encoding"] &&
										response.headers["content-encoding"] !== "identity"
									? "Unexpected content encoding"
									: Number(response.headers["content-length"]) > limit
										? "Source response too large"
										: undefined;
					if (refusal) {
						reject(new OfficialSourceError(refusal));
						response.destroy();
						return;
					}
					const chunks: Buffer[] = [];
					let size = 0;
					response.on("data", (chunk: Buffer) => {
						size += chunk.length;
						if (size <= limit) chunks.push(chunk);
						else {
							reject(new OfficialSourceError("Source response too large"));
							response.destroy();
						}
					});
					response.on("error", reject);
					response.on("end", () => {
						const body = Buffer.concat(chunks);
						resolve({
							body,
							hash: createHash("sha256").update(body).digest("hex"),
							kind: approved.kind,
						});
					});
				},
			);
			request.on("error", reject);
		},
	);
}

let active = 0;
function failure(response: ServerResponse, status: number, error: string) {
	response.writeHead(status, {
		"Content-Type": "application/json",
		"Cache-Control": "no-store",
		"X-Content-Type-Options": "nosniff",
	});
	response.end(JSON.stringify({ error }));
}

async function handle(req: IncomingMessage, res: ServerResponse) {
	const host = req.headers.host ?? "";
	if (
		req.method !== "POST" ||
		!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
		req.headers.origin !== `http://${host}` ||
		req.headers["content-type"] !== "application/json"
	) {
		failure(
			res,
			403,
			"Official URL intake is available from the local Murai server.",
		);
		return;
	}
	if (active >= 2) {
		failure(res, 429, "Another source is loading. Try again shortly.");
		return;
	}
	active++;
	const abort = new AbortController();
	const timeout = setTimeout(() => {
		abort.abort();
		if (!req.complete) req.destroy();
	}, 15000);
	res.on("close", () => abort.abort());
	try {
		const chunks: Buffer[] = [];
		let size = 0;
		for await (const chunk of req) {
			size += chunk.length;
			if (size > 1024) {
				failure(res, 413, "Source URL is too long.");
				return;
			}
			chunks.push(chunk);
		}
		let input: unknown;
		try {
			input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
		} catch {
			failure(res, 400, "Send a valid source request.");
			return;
		}
		const source =
			input &&
			typeof input === "object" &&
			"url" in input &&
			typeof input.url === "string"
				? findOfficialSource(input.url)
				: undefined;
		if (!source) {
			failure(res, 400, "Choose one of the supported official URLs.");
			return;
		}
		const data = await getOfficial(source.url, abort.signal);
		const body =
			data.kind === "html" ? htmlText(data.body.toString("utf8")) : data.body;
		if (!body.length || (typeof body === "string" && body.length > 80_000)) {
			failure(res, 422, "This source has no usable text or is too long.");
			return;
		}
		res.writeHead(200, {
			"Content-Type":
				data.kind === "pdf" ? "application/pdf" : "text/plain; charset=utf-8",
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
			"X-Murai-SHA256": data.hash,
			"X-Murai-Retrieved": new Date().toISOString(),
		});
		res.end(body);
	} catch {
		if (!res.destroyed)
			failure(
				res,
				502,
				"Could not read the official source. Try again, paste its text, or upload a PDF.",
			);
	} finally {
		clearTimeout(timeout);
		active--;
	}
}

export function officialMiddleware(
	req: IncomingMessage,
	res: ServerResponse,
	next: () => void,
) {
	if (req.url !== "/api/intake/official") {
		next();
		return;
	}
	void handle(req, res);
}

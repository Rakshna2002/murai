import { useEffect, useRef, useState } from "react";
import {
	findOfficialSource,
	intakeSource,
	officialSources,
	excerptsFrom,
	type ImportedText,
} from "./intake-source";
import { canScanPdf, pdfNotice, readPdf } from "./read-pdf";
import { scanPageLimit } from "./pdf-messages";

export function canFetchOfficial() {
	return (
		location.protocol === "http:" &&
		["127.0.0.1", "localhost"].includes(location.hostname)
	);
}

async function importOfficial(
	value: string,
	signal: AbortSignal,
	progress: (message: string) => void,
): Promise<ImportedText> {
	const approved = findOfficialSource(value);
	if (!approved) throw Error("Choose one of the supported official URLs.");
	const response = await fetch("/api/intake/official", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ url: approved.url }),
		credentials: "omit",
		redirect: "error",
		signal,
	});
	if (!response.ok) {
		const failure = await response.json().catch(() => null);
		throw Error(
			typeof failure?.error === "string"
				? failure.error
				: "Official URL intake needs the local Murai server.",
		);
	}
	const source = intakeSource.parse({
		kind: "official",
		url: approved.url,
		sha256: response.headers.get("x-murai-sha256"),
		retrieved: response.headers.get("x-murai-retrieved"),
	});
	if (approved.kind === "html") {
		const excerpts = excerptsFrom([
			{ label: "Official page", text: await response.text() },
		]);
		if (!excerpts.length)
			throw Error("The official page had no readable text.");
		return { source, excerpts };
	}
	const pdf = await readPdf(await response.blob(), signal, progress);
	if (source.sha256 !== pdf.sha256)
		throw Error("The downloaded PDF did not match the source fingerprint.");
	return {
		source,
		excerpts: excerptsFrom(pdf.parts),
		warning: pdfNotice(pdf),
	};
}

export function ImportInputs({
	mode,
	done,
}: {
	mode: "pdf" | "official";
	done: (document: ImportedText) => void;
}) {
	const [file, setFile] = useState<File>();
	const [url, setUrl] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [progress, setProgress] = useState("");
	const active = useRef<AbortController>(null);
	useEffect(() => () => active.current?.abort(), []);

	async function run() {
		const controller = new AbortController();
		active.current = controller;
		setBusy(true);
		setError("");
		setProgress("Reading source…");
		try {
			const signal = AbortSignal.any([
				controller.signal,
				AbortSignal.timeout(canScanPdf ? 140_000 : 35_000),
			]);
			if (mode === "official") {
				const doc = await importOfficial(url, signal, setProgress);
				signal.throwIfAborted();
				done(doc);
			} else if (file) {
				const pdf = await readPdf(file, signal, setProgress);
				signal.throwIfAborted();
				done({
					source: { kind: "pdf", sha256: pdf.sha256 },
					excerpts: excerptsFrom(pdf.parts),
					warning: pdfNotice(pdf),
				});
			}
		} catch (failure) {
			if (!controller.signal.aborted) {
				setError(
					failure instanceof Error && failure.name === "Error"
						? failure.message
						: "The source could not be read. Try again.",
				);
			}
		} finally {
			if (active.current === controller) {
				active.current = null;
				setBusy(false);
			}
		}
	}
	return (
		<>
			{mode === "pdf" ? (
				<>
					<label>
						Instruction PDF{" "}
						<input
							type="file"
							accept="application/pdf,.pdf"
							disabled={busy}
							onChange={(event) => {
								setFile(event.target.files?.[0]);
								setError("");
							}}
						/>
					</label>
					<p>
						Use a PDF up to 8 MB and 25 pages.{" "}
						{canScanPdf
							? `Murai can read up to ${scanPageLimit} scanned pages in English on this device.`
							: "Open the web app for scanned PDFs."}{" "}
						Choose the relevant excerpt before sending text to Ollama.
					</p>
				</>
			) : (
				<>
					<label>
						<span id="official-source-label">Official source</span>
						<select
							aria-labelledby="official-source-label"
							value={findOfficialSource(url)?.url ?? ""}
							disabled={busy}
							onChange={(event) => {
								setUrl(event.target.value);
								setError("");
							}}
						>
							<option value="">Choose a supported source</option>
							{officialSources.map((item) => (
								<option key={item.url} value={item.url}>
									{item.label}
								</option>
							))}
						</select>
					</label>
					<label>
						Official URL
						<input
							type="url"
							value={url}
							maxLength={480}
							disabled={busy}
							onChange={(event) => {
								setUrl(event.target.value);
								setError("");
							}}
							placeholder="https://"
						/>
					</label>
					<p>
						Murai fetches only the listed public sources. Use paste or PDF for
						other material.
					</p>
				</>
			)}
			<div className="actions">
				<button
					type="button"
					className="primary"
					disabled={busy || (mode === "pdf" ? !file : !url.trim())}
					onClick={() => void run()}
				>
					{mode === "pdf" ? "Read PDF" : "Read official URL"}
				</button>
				{busy && (
					<button
						type="button"
						className="outline"
						onClick={() => {
							active.current?.abort();
							setBusy(false);
						}}
					>
						Cancel source import
					</button>
				)}
			</div>
			{busy && <p role="status">{progress}</p>}
			{error && <p role="alert">{error}</p>}
		</>
	);
}

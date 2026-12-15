import PdfWorker from "#pdf-reader";
import type { Excerpt } from "./intake-source";

export const pdfLimit = 8 * 1024 * 1024;
type Result = { parts: Excerpt[]; blank: number; sha256: string };

export async function readPdf(
	file: Blob,
	signal: AbortSignal,
): Promise<Result> {
	if (file.size > pdfLimit) throw Error("Choose a PDF smaller than 8 MB.");
	const data = await file.arrayBuffer();
	signal.throwIfAborted();
	if (new TextDecoder().decode(data.slice(0, 5)) !== "%PDF-")
		throw Error("Choose a valid PDF file.");
	const hash = await crypto.subtle.digest("SHA-256", data);
	const sha256 = Array.from(new Uint8Array(hash), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
	signal.throwIfAborted();
	const worker = new PdfWorker();
	return new Promise((resolve, reject) => {
		function finish() {
			clearTimeout(timeout);
			signal.removeEventListener("abort", abort);
			worker.terminate();
		}
		function abort() {
			finish();
			reject(signal.reason);
		}
		const timeout = setTimeout(() => {
			finish();
			reject(Error("PDF reading took too long. Try a smaller document."));
		}, 15000);
		signal.addEventListener("abort", abort, { once: true });
		worker.onerror = () => {
			finish();
			reject(Error("The PDF reader could not start. Try a recent browser."));
		};
		worker.onmessage = ({ data }) => {
			if (!data || (!("error" in data) && !("parts" in data))) return;
			finish();
			if (data.error) reject(Error(data.error));
			else if (!data.parts.length)
				reject(
					Error(
						"No selectable text found. Scans and image-only pages need OCR first.",
					),
				);
			else resolve({ parts: data.parts, blank: data.blank, sha256 });
		};
		worker.postMessage(data, [data]);
	});
}

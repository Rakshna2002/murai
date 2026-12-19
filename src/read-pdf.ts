import PdfWorker from "#pdf-reader";
import type { Excerpt } from "./intake-source";
import {
	scanPageLimit,
	type PdfRequest,
	type PdfResponse,
} from "./pdf-messages";
import type { Worker as OcrWorker } from "tesseract.js";

export const pdfLimit = 8 * 1024 * 1024;
type Result = {
	parts: Excerpt[];
	unread: number;
	scanned: number;
	sha256: string;
};
export const canScanPdf =
	import.meta.env.MODE !== "standalone" &&
	typeof OffscreenCanvas !== "undefined";

export async function readPdf(
	file: Blob,
	signal: AbortSignal,
	progress: (message: string) => void,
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
		let ocr: OcrWorker | undefined;
		let finished = false;
		function finish() {
			finished = true;
			clearTimeout(timeout);
			signal.removeEventListener("abort", abort);
			worker.terminate();
			if (ocr) void ocr.terminate();
		}
		function abort() {
			finish();
			reject(signal.reason);
		}
		const timeout = setTimeout(
			() => {
				finish();
				reject(Error("PDF reading took too long. Try a smaller document."));
			},
			canScanPdf ? 120_000 : 15_000,
		);
		signal.addEventListener("abort", abort, { once: true });
		worker.onerror = () => {
			finish();
			reject(Error("The PDF reader could not start. Try a recent browser."));
		};
		worker.onmessage = async ({ data }: MessageEvent<PdfResponse>) => {
			if (finished || !data) return;
			if (data.type === "scan" && canScanPdf) {
				progress(`Recognizing text on page ${data.page}…`);
				try {
					if (!ocr) {
						const { createEnglishOcr } = await import("./ocr");
						if (finished) return;
						ocr = await createEnglishOcr();
						if (finished) {
							void ocr.terminate();
							return;
						}
					}
					const result = await ocr.recognize(data.image);
					if (!finished) {
						const message: PdfRequest = {
							type: "recognized",
							text: result.data.text,
						};
						worker.postMessage(message);
					}
				} catch {
					if (!finished) {
						finish();
						reject(
							Error(
								"Scan recognition failed. Try a smaller or clearer English PDF.",
							),
						);
					}
				}
				return;
			}
			if (data.type === "error") {
				finish();
				reject(Error(data.message));
			} else if (data.type === "done") {
				finish();
				if (data.parts.length)
					resolve({
						parts: data.parts,
						unread: data.unread,
						scanned: data.scanned,
						sha256,
					});
				else
					reject(
						Error(
							canScanPdf
								? "No readable text found. Try a clearer English scan."
								: "No selectable text found. Use Murai in a browser over HTTP or HTTPS to recognize scanned pages.",
						),
					);
			}
		};
		const message: PdfRequest = { type: "read", data, scan: canScanPdf };
		worker.postMessage(message, [data]);
	});
}

export function pdfNotice(pdf: Result) {
	return [
		pdf.scanned
			? "Some pages use OCR. Compare the recognized text with the PDF before keeping steps."
			: "",
		pdf.unread
			? `${pdf.unread} page(s) had no readable text. Murai tries OCR on up to ${scanPageLimit} scanned pages per import.`
			: "",
	]
		.filter(Boolean)
		.join(" ");
}

import { AnnotationMode, getDocument, type PDFPageProxy } from "pdfjs-dist";
import "pdfjs-dist/build/pdf.worker.mjs";
import {
	scanPageLimit,
	type PdfRequest,
	type PdfResponse,
} from "./pdf-messages";

function reply(message: PdfResponse) {
	self.postMessage(message);
}

class ScanCanvasFactory {
	create(width: number, height: number) {
		if (width * height > 25_000_000) throw Error("Canvas too large");
		const canvas = new OffscreenCanvas(width, height);
		const context = canvas.getContext("2d");
		if (!context) throw Error("Canvas unavailable");
		return { canvas, context };
	}
	reset(
		target: ReturnType<ScanCanvasFactory["create"]>,
		width: number,
		height: number,
	) {
		if (width * height > 25_000_000) throw Error("Canvas too large");
		target.canvas.width = width;
		target.canvas.height = height;
	}
	destroy(target: ReturnType<ScanCanvasFactory["create"]>) {
		this.reset(target, 0, 0);
	}
}

let acceptRecognized: ((text: string) => void) | undefined;
async function scanPage(page: PDFPageProxy, number: number) {
	const natural = page.getViewport({ scale: 1 });
	const scale = Math.min(2.5, 1900 / Math.max(natural.width, natural.height));
	const viewport = page.getViewport({ scale });
	const factory = new ScanCanvasFactory();
	const target = factory.create(
		Math.ceil(viewport.width),
		Math.ceil(viewport.height),
	);
	try {
		await page.render({
			canvas: null,
			// PDF.js accepts the worker's context at runtime but types the DOM context.
			canvasContext: target.context as unknown as CanvasRenderingContext2D,
			viewport,
			annotationMode: AnnotationMode.DISABLE,
		}).promise;
		const image = await target.canvas.convertToBlob();
		return await new Promise<string>((resolve) => {
			acceptRecognized = resolve;
			reply({ type: "scan", page: number, image });
		});
	} finally {
		factory.destroy(target);
	}
}

self.onmessage = async ({ data }: MessageEvent<PdfRequest>) => {
	if (data?.type === "recognized") {
		acceptRecognized?.(data.text);
		acceptRecognized = undefined;
		return;
	}
	if (data?.type !== "read" || !(data.data instanceof ArrayBuffer)) return;
	try {
		const loading = getDocument({
			data: new Uint8Array(data.data),
			useWasm: false,
			useWorkerFetch: false,
			disableFontFace: true,
			verbosity: 0,
			CanvasFactory: ScanCanvasFactory,
			maxImageSize: 25_000_000,
		});
		const document = await loading.promise;
		if (document.numPages > 25) {
			reply({ type: "error", message: "Use a PDF with 25 pages or fewer." });
			return;
		}
		const parts = [];
		let size = 0;
		let unread = 0;
		let scanned = 0;
		let attempts = 0;
		for (let number = 1; number <= document.numPages; number++) {
			const page = await document.getPage(number);
			const { items } = await page.getTextContent();
			let text = items
				.map((item) =>
					"str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
				)
				.join("")
				.trim();
			let label = `Page ${number}`;
			if (!text && data.scan && attempts < scanPageLimit) {
				attempts++;
				try {
					text = (await scanPage(page, number)).trim();
				} catch {
					// Keep readable pages if this page cannot be rasterized.
				}
				if (text) {
					scanned++;
					label += " (OCR)";
				}
			}
			size += text.length;
			if (size > 80_000) {
				reply({
					type: "error",
					message: "The PDF has too much text. Import a shorter document.",
				});
				return;
			}
			if (text) parts.push({ label, text });
			else unread++;
			page.cleanup();
		}
		await loading.destroy();
		reply({ type: "done", parts, unread, scanned });
	} catch {
		reply({
			type: "error",
			message:
				"This PDF could not be read. Check that it opens and is not password protected.",
		});
	}
};

import { getDocument } from "pdfjs-dist";
import "pdfjs-dist/build/pdf.worker.mjs";

self.onmessage = async ({ data }: MessageEvent<ArrayBuffer>) => {
	if (!(data instanceof ArrayBuffer)) return;
	try {
		const loading = getDocument({
			data: new Uint8Array(data),
			useWasm: false,
			useWorkerFetch: false,
			disableFontFace: true,
			verbosity: 0,
		});
		const document = await loading.promise;
		if (document.numPages > 25) {
			self.postMessage({ error: "Use a PDF with 25 pages or fewer." });
			return;
		}
		const parts = [];
		let size = 0;
		let blank = 0;
		for (let number = 1; number <= document.numPages; number++) {
			const page = await document.getPage(number);
			const { items } = await page.getTextContent();
			const text = items
				.map((item) =>
					"str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
				)
				.join("")
				.trim();
			size += text.length;
			if (size > 80_000) {
				self.postMessage({
					error: "The PDF has too much text. Import a shorter document.",
				});
				return;
			}
			if (text) parts.push({ label: `Page ${number}`, text });
			else blank++;
			page.cleanup();
		}
		await loading.destroy();
		self.postMessage({ parts, blank });
	} catch {
		self.postMessage({
			error:
				"This PDF could not be read. Check that it opens and is not password protected.",
		});
	}
};

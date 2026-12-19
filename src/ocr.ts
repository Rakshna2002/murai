import { createWorker, OEM } from "tesseract.js";

export function createEnglishOcr() {
	const assets = new URL(`${import.meta.env.BASE_URL}ocr/`, location.href);
	return createWorker("eng", OEM.LSTM_ONLY, {
		workerPath: new URL("worker.min.js", assets).href,
		corePath: new URL("tesseract-core-lstm.wasm.js", assets).href,
		langPath: assets.href,
		workerBlobURL: false,
		cacheMethod: "none",
		errorHandler: () => {},
	});
}

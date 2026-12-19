import { createReadStream, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import type { Plugin } from "vite";

const resolve = createRequire(import.meta.url).resolve;
const packageFile = (packageName: string, path: string) =>
	join(dirname(resolve(`${packageName}/package.json`)), path);
const assets = [
	["worker.min.js", "tesseract.js", "dist/worker.min.js", "text/javascript"],
	[
		"tesseract-core-lstm.wasm.js",
		"tesseract.js-core",
		"tesseract-core-lstm.wasm.js",
		"text/javascript",
	],
	[
		"eng.traineddata.gz",
		"@tesseract.js-data/eng",
		"4.0.0_best_int/eng.traineddata.gz",
		"application/gzip",
	],
	["tesseract-license.txt", "tesseract.js", "LICENSE.md", "text/plain"],
	["core-license.txt", "tesseract.js-core", "LICENSE", "text/plain"],
] as const;

export function ocrAssets(): Plugin {
	return {
		name: "murai-ocr-assets",
		configureServer(server) {
			const files = new Map(
				assets.map(([name, pkg, path, type]) => [
					`${server.config.base}ocr/${name}`,
					{ path: packageFile(pkg, path), type },
				]),
			);
			server.middlewares.use((req, res, next) => {
				const asset = req.url && files.get(req.url);
				if (!asset || req.method !== "GET") {
					next();
					return;
				}
				res.setHeader("Content-Type", asset.type);
				void pipeline(createReadStream(asset.path), res).catch(() =>
					res.destroy(),
				);
			});
		},
		generateBundle() {
			for (const [name, pkg, path] of assets) {
				this.emitFile({
					type: "asset",
					fileName: `ocr/${name}`,
					source: readFileSync(packageFile(pkg, path)),
				});
			}
		},
	};
}

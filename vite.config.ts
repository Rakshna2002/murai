import { fileURLToPath } from "node:url";
import { defineConfig, normalizePath } from "vite";
import { officialMiddleware } from "./server/official-intake.ts";
import { ocrAssets } from "./server/ocr-assets.ts";

export default defineConfig(({ mode }) => ({
	resolve: {
		alias: {
			"#pdf-reader":
				normalizePath(
					fileURLToPath(new URL("./src/pdf-worker.ts", import.meta.url)),
				) + (mode === "standalone" ? "?worker&inline" : "?worker"),
		},
	},
	plugins: [
		...(mode === "standalone" ? [] : [ocrAssets()]),
		{
			name: "murai-official-intake",
			configureServer(server) {
				server.middlewares.use(officialMiddleware);
			},
			configurePreviewServer(server) {
				server.middlewares.use(officialMiddleware);
			},
		},
	],
}));

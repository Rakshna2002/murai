import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync(".tmp/standalone" + path, "utf8");
let html = read("/index.html");
const css = read(html.match(/href="([^"]+.css)"/)[1]).replace(
	/url\(["']?(\/[^"')]+)["']?\)/g,
	(_, path) => {
		const mime = path.endsWith(".svg") ? "image/svg+xml" : "font/woff2";
		return (
			"url(data:" +
			mime +
			";base64," +
			readFileSync(".tmp/standalone" + path).toString("base64") +
			")"
		);
	},
);
const js = read(html.match(/src="([^"]+.js)"/)[1]);
html = html
	.replace(/<link rel="preload" as="image"[^>]+>\s*/, "")
	.replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
	.replace(
		/<script[^>]*><\/script>/,
		() =>
			'<script type="module">' +
			js.replaceAll("</script", "<\\/script") +
			"</script>",
	);
writeFileSync("Murai.html", html);

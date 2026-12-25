import { expect, test } from "vitest";
import {
	excerptsFrom,
	findOfficialSource,
	officialSources,
} from "../src/intake-source";
import { htmlText, isPublicIPv4 } from "./official-intake";

test("only exact registered official sources are accepted", () => {
	const source = officialSources[0];
	expect(findOfficialSource(source.url)).toBe(source);
	expect(findOfficialSource("https://example.com/")).toBeUndefined();
	expect(findOfficialSource(source.url + "?other=1")).toBeUndefined();
	expect(
		findOfficialSource(source.url.replace("https", "http")),
	).toBeUndefined();
});

test("destination policy accepts only public IPv4 addresses", () => {
	expect(isPublicIPv4("8.8.8.8")).toBe(true);
	for (const address of [
		"127.0.0.1",
		"192.168.1.2",
		"169.254.169.254",
		"10.0.0.1",
		"100.64.0.2",
		"0.0.0.0",
		"::1",
		"224.0.0.1",
	]) {
		expect(isPublicIPv4(address)).toBe(false);
	}
});

test("extracts main plain text without scripts or hidden and surrounding UI content", () => {
	const html =
		"<nav>Outside</nav><main><h1>Apply</h1><p>Submit <strong>the form</strong>.</p><script>ignore()</script><p hidden>secret</p><footer>footer</footer></main>";
	expect(htmlText(html)).toBe("Apply\nSubmit the form.");
});

test("registered notices can retain a table inside an ASP.NET form without including controls", () => {
	const html =
		'<main><form><input type="hidden" value="secret"><button>Search</button><table><tr><td>Scholarship notice</td></tr></table></form></main>';
	expect(htmlText(html)).toBe("");
	expect(htmlText(html, true)).toBe("Scholarship notice");
});

test("chunks every non-empty source line without changing page order or exceeding limits", () => {
	const lines = Array.from({ length: 55 }, (_, i) => `Line ${i + 1}`);
	const chunks = excerptsFrom([
		{ label: "Page 1", text: lines.join("\n") },
		{ label: "Page 2", text: "Final page" },
	]);
	expect(chunks.flatMap((chunk) => chunk.text.split("\n"))).toEqual([
		...lines,
		"Final page",
	]);
	expect(
		chunks.every(
			(chunk) =>
				chunk.text.length <= 2400 && chunk.text.split("\n").length <= 24,
		),
	).toBe(true);
	expect(chunks.map((chunk) => chunk.label)).toEqual([
		"Page 1 · Part 1",
		"Page 1 · Part 2",
		"Page 1 · Part 3",
		"Page 2",
	]);
});

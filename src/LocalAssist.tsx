import { useEffect, useRef, useState } from "react";
import { local, enabled, model, fallback } from "./provider";
export function LocalAssist({
	text,
	choose,
}: {
	text: string;
	choose: (n: number) => void;
}) {
	const active = useRef<AbortController | null>(null);
	const [status, set] = useState("");
	useEffect(() => () => active.current?.abort(), []);
	if (!enabled()) return null;
	const busy = status === "Checking local model…";
	async function run() {
		const control = new AbortController();
		active.current = control;
		const signal = AbortSignal.any([
			control.signal,
			AbortSignal.timeout(15000),
		]);
		set("Checking local model…");
		try {
			const choice = await local(text, signal);
			if (!signal.aborted) {
				choose(choice);
				set("Local model suggestion. Confirm the issue below.");
			}
		} catch {
			if (!control.signal.aborted) {
				choose(await fallback(text, signal));
				set("Local model unavailable or output invalid. Using keywords.");
			}
		}
	}
	return (
		<>
			<p>
				Send only this description to {model} on this computer. Do not include
				private details.
			</p>
			<button
				type="button"
				className="outline"
				disabled={!text.trim()}
				onClick={() => {
					if (busy) {
						active.current?.abort();
						set("Cancelled");
					} else void run();
				}}
			>
				{busy ? "Cancel" : "Suggest with local AI"}
			</button>
			<p role="status">{status}</p>
		</>
	);
}

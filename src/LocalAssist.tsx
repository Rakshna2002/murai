import { useEffect, useRef, useState } from "react";
import { local, enabled, model, fallback } from "./provider";
export function LocalAssist({
	text,
	choose,
}: {
	text: string;
	choose: (n: number) => void;
}) {
	if (!enabled()) return null;
	return (
		<LocalRequest
			description={`Send this description to ${model} on this computer. Avoid private details.`}
			label="Suggest with local AI"
			disabled={!text.trim()}
			request={async (signal) => {
				const suggestion = await local(text, signal);
				const keywordSuggestion = await fallback(text, signal);
				if (signal.aborted) return;
				if (keywordSuggestion !== 7 && keywordSuggestion !== suggestion) {
					return "Local model suggestion differs from the keyword match. Review and confirm the issue below.";
				}
				choose(suggestion);
			}}
			success="Local model suggestion. Confirm the issue below."
			recover={async (signal) => {
				choose(await fallback(text, signal));
				return "Local model unavailable or output invalid. Using keywords.";
			}}
		/>
	);
}

export function LocalRequest({
	description,
	label,
	disabled,
	request,
	success,
	recover,
}: {
	description: string;
	label: string;
	disabled: boolean;
	request: (signal: AbortSignal) => Promise<string | undefined | void>;
	success: string;
	recover: (signal: AbortSignal) => Promise<string>;
}) {
	const active = useRef<AbortController | null>(null);
	const [status, set] = useState("");
	useEffect(() => () => active.current?.abort(), []);
	const busy = status === "Checking local model…";
	async function run() {
		const control = new AbortController();
		active.current = control;
		const signal = AbortSignal.any([
			control.signal,
			AbortSignal.timeout(45000),
		]);
		set("Checking local model…");
		try {
			const notice = await request(signal);
			if (!signal.aborted) set(notice ?? success);
		} catch {
			if (!control.signal.aborted) {
				const notice = await recover(signal);
				if (!control.signal.aborted) set(notice);
			}
		}
	}
	return (
		<>
			<p>{description}</p>
			<button
				type="button"
				className="outline"
				disabled={!busy && disabled}
				onClick={() => {
					if (busy) {
						active.current?.abort();
						set("Cancelled");
					} else void run();
				}}
			>
				{busy ? "Cancel" : label}
			</button>
			<p role="status">{status}</p>
		</>
	);
}

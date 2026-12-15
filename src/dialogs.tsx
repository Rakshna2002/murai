import { LocalAssist, LocalRequest } from "./LocalAssist";
import { enabled, intakeLimit, localIntake } from "./provider";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Copy, ExternalLink, X } from "lucide-react";
import { categories, copy, fields, url } from "./content";
import { advice, create, parse, suggest, type Journey } from "./engine";

export function Modal({
	title,
	close,
	children,
}: {
	title: string;
	close: () => void;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const el = ref.current;
		el?.showModal();
		return () => el?.close();
	}, []);
	return (
		<dialog aria-labelledby="dialog-title" ref={ref} onCancel={close}>
			<header>
				<h2 id="dialog-title">{title}</h2>
				<button type="button" aria-label="Close" onClick={close}>
					<X />
				</button>
			</header>
			{children}
		</dialog>
	);
}
export function Source() {
	return (
		<a className="source" href={url} target="_blank" rel="noreferrer">
			Ministry of Education · 2025–26 FAQ <ExternalLink size={16} />
		</a>
	);
}
export function Intake({ start }: { start: (j: Journey) => void }) {
	const [name, setName] = useState(""),
		[raw, write] = useState(""),
		[preview, review] = useState<ReturnType<typeof parse>>(),
		[excluded, setExcluded] = useState<string[]>([]);
	const canUseLocalAI = enabled();
	return (
		<>
			<p>
				{canUseLocalAI
					? "Paste instructions and review the suggested action lines, or use numbered steps."
					: "Number each instruction to build a personal journey."}{" "}
				Check conditions and deadlines with the issuer. {copy.private}
			</p>
			<label>
				Journey name
				<input
					value={name}
					maxLength={80}
					onChange={(e) => setName(e.target.value)}
					placeholder="e.g. Internship application"
				/>
			</label>
			{!preview ? (
				<>
					<label>
						Instructions
						<textarea
							rows={6}
							maxLength={8000}
							value={raw}
							onChange={(e) => write(e.target.value)}
							placeholder={
								"1. Update my résumé\n2. Request a reference\n3. Submit application"
							}
						/>
					</label>
					<button
						type="button"
						className="primary"
						disabled={!name.trim() || !raw.trim()}
						onClick={() => review(parse(raw))}
					>
						Review steps <ArrowRight />
					</button>
					{canUseLocalAI && (
						<LocalRequest
							key={raw}
							description={`Local AI can pick action lines from up to ${intakeLimit} characters. Only the instructions are sent to Ollama on this computer.`}
							label="Find steps with local AI"
							disabled={!name.trim() || !raw.trim() || raw.length > intakeLimit}
							request={async (signal) => {
								const draft = await localIntake(raw, signal);
								if (!signal.aborted) review(draft);
							}}
							success="Review the proposed steps."
							recover={async () =>
								"Local AI could not read these instructions. Retry or use numbered lines and Review steps."
							}
						/>
					)}
				</>
			) : (
				<>
					<p role="status">
						{preview.rows.length - excluded.length} steps selected ·{" "}
						{preview.omitted} lines skipped. Review the order, conditions and
						deadlines before continuing. Your steps are unverified.
					</p>
					{preview.rows.map((row, i) => (
						<div key={row.ref}>
							<label>
								{row.ref}
								<input
									maxLength={220}
									value={row.title}
									disabled={excluded.includes(row.ref)}
									onChange={(e) =>
										review({
											...preview,
											rows: preview.rows.map((r, n) =>
												i === n ? { ...r, title: e.target.value } : r,
											),
										})
									}
								/>
							</label>
							<label className="task">
								<input
									type="checkbox"
									checked={!excluded.includes(row.ref)}
									onChange={(e) =>
										setExcluded(
											e.target.checked
												? excluded.filter((ref) => ref !== row.ref)
												: [...excluded, row.ref],
										)
									}
								/>
								Include {row.ref.toLowerCase()}
							</label>
						</div>
					))}
					<div className="actions">
						<button
							type="button"
							className="outline"
							onClick={() => {
								setExcluded([]);
								review(undefined);
							}}
						>
							Edit input
						</button>
						<button
							type="button"
							className="primary"
							disabled={
								!name.trim() ||
								preview.rows.length === excluded.length ||
								preview.rows.some(
									(r) => !excluded.includes(r.ref) && !r.title.trim(),
								)
							}
							onClick={() => {
								const rows = preview.rows
									.filter((r) => !excluded.includes(r.ref))
									.map((r, index) => ({
										...r,
										needs: index ? [index - 1] : [],
									}));
								start(create(name, rows));
							}}
						>
							Start journey
						</button>
					</div>
				</>
			)}
		</>
	);
}
export function Help({
	j,
	i,
	record,
	share,
}: {
	j: Journey;
	i: number;
	record: (n: number) => void;
	share: () => void;
}) {
	const [text, write] = useState(""),
		[choice, choose] = useState(j.blocks[i] ?? 7);
	return (
		<>
			<p>
				{j.rows[i].title} · {copy.private}
			</p>
			<label>
				What happened?
				<textarea
					value={text}
					maxLength={500}
					placeholder="I don’t have a certificate…"
					onChange={(e) => {
						write(e.target.value);
						choose(suggest(e.target.value));
					}}
				/>
			</label>
			<LocalAssist key={text} text={text} choose={choose} />
			<label>
				Confirm the closest issue
				<select value={choice} onChange={(e) => choose(Number(e.target.value))}>
					{categories.map((s, n) => (
						<option key={s} value={n}>
							{s}
						</option>
					))}
				</select>
			</label>
			<p>Only the confirmed category is recorded.</p>
			{j.blocks[i] !== choice ? (
				<button
					type="button"
					className="primary"
					onClick={() => record(choice)}
				>
					Check options
				</button>
			) : (
				<>
					<div className="notice" role="status">
						{advice(j, i, choice)}
					</div>
					{j.id === "sample" && <Source />}
					<div className="actions">
						<button type="button" className="primary" onClick={share}>
							Create Stuck Card
						</button>
						<button
							type="button"
							className="outline"
							onClick={() => record(-1)}
						>
							Clear blocker
						</button>
					</div>
				</>
			)}
		</>
	);
}
export function Card({ j, i }: { j: Journey; i: number }) {
	const demo = j.id === "sample";
	const [values, edit] = useState([
		demo ? j.name + " (practice)" : "My application",
		demo ? j.rows[i].title : "Step " + (i + 1),
		categories[j.blocks[i]],
		"",
		"",
		"" + (demo ? url : "Personal instructions"),
		"Can you help me identify the next step?",
		"",
	]);
	const [preview, show] = useState(false),
		[result, report] = useState("");
	const content = fields
		.map((f, n) => (values[n].trim() ? f + ": " + values[n] : ""))
		.filter(Boolean)
		.join("\n\n");
	const sensitive = values.some(
		(v, n) =>
			(n !== 5 || v !== url) &&
			/@|(?:\d[ .-]?){6}|password|aadhaar|account number/i.test(v),
	);
	return (
		<>
			<p>
				{copy.private} Review every field before copying. Copies leave Murai and
				cannot be revoked.
			</p>
			{preview ? (
				<pre>{content}</pre>
			) : (
				fields.map((f, n) => (
					<label key={f}>
						{f}
						<input
							maxLength={350}
							value={values[n]}
							onChange={(e) =>
								edit(values.map((v, k) => (n === k ? e.target.value : v)))
							}
						/>
					</label>
				))
			)}
			{sensitive && (
				<p role="alert">Remove possible sensitive details before copying.</p>
			)}
			<div className="actions">
				<button
					type="button"
					className="outline"
					disabled={!content}
					onClick={() => {
						show(!preview);
						report("");
					}}
				>
					{preview ? "Edit" : "Preview"}
				</button>
				{preview && (
					<button
						type="button"
						className="primary"
						disabled={sensitive}
						onClick={async () => {
							try {
								await navigator.clipboard.writeText(content);
								report("Copied to clipboard");
							} catch {
								report(
									"Clipboard unavailable. Select the preview and copy manually.",
								);
							}
						}}
					>
						<Copy />
						Copy card
					</button>
				)}
			</div>
			<p role="status">{result}</p>
		</>
	);
}

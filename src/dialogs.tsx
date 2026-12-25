import { LocalAssist, LocalRequest } from "./LocalAssist";
import { enabled, intakeLimit, localIntake, readSelection } from "./provider";
import { canFetchOfficial, ImportInputs } from "./ImportInputs";
import type { ImportedText } from "./intake-source";
import {
	sourcesReviewedOn,
	verifiedTemplate,
	verifiedTemplates,
	type VerifiedTemplate,
} from "./verified-journeys";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Copy, ExternalLink, X } from "lucide-react";
import { categories, copy, fields, url } from "./content";
import {
	advice,
	create,
	journeyStepLimit,
	parse,
	suggest,
	type Journey,
} from "./engine";

type DraftRows = ReturnType<typeof parse>["rows"];
type ExcerptDrafts = Record<number, DraftRows>;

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
			<div className="dialog-body">{children}</div>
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

export function VerifiedSource({
	template,
	reference,
}: {
	template: VerifiedTemplate;
	reference: string;
}) {
	return (
		<div>
			<p>
				{template.authority} · {reference}. Source checked{" "}
				{template.sourceReviewedOn ?? sourcesReviewedOn}.
			</p>
			<a
				className="source"
				href={template.sourceUrl}
				target="_blank"
				rel="noreferrer"
			>
				{template.sourceLabel} <ExternalLink size={16} />
			</a>
			<a
				className="source"
				href={template.portalUrl}
				target="_blank"
				rel="noreferrer"
			>
				Open official portal <ExternalLink size={16} />
			</a>
		</div>
	);
}

export function VerifiedCatalog({
	journeys,
	choose,
}: {
	journeys: Journey[];
	choose: (template: VerifiedTemplate) => void;
}) {
	return (
		<>
			<p>
				Choose a central or state journey. Check the official portal for current
				eligibility, documents and deadlines.
			</p>
			{verifiedTemplates.map((template) => {
				const saved = journeys.find((journey) => journey.id === template.id);
				return (
					<section className="verified-card" key={template.id}>
						<span className="eyebrow">{template.jurisdiction}</span>
						<h3>{template.name}</h3>
						<p>{template.overview}</p>
						<button
							type="button"
							className="outline"
							disabled={!saved && journeys.length >= 50}
							onClick={() => choose(template)}
						>
							{saved ? "Resume" : "Start"} {template.name}{" "}
							<ArrowRight size={16} />
						</button>
					</section>
				);
			})}
		</>
	);
}
export function Intake({ start }: { start: (j: Journey) => void }) {
	const [name, setName] = useState(""),
		[raw, write] = useState(""),
		[mode, setMode] = useState<"paste" | "pdf" | "official">("paste"),
		[imported, setImported] = useState<ImportedText>(),
		[excerptIndex, setExcerptIndex] = useState(0),
		[preview, review] = useState<ReturnType<typeof parse>>(),
		[kept, setKept] = useState<ExcerptDrafts>({}),
		[excluded, setExcluded] = useState<string[]>([]);
	const canUseLocalAI = enabled();
	const excerpt = imported?.excerpts[excerptIndex];
	const instructions = mode === "paste" ? raw : (excerpt?.text ?? "");
	const selected =
		preview?.rows.filter((row) => !excluded.includes(row.ref)) ?? [];
	const keptCount = Object.values(kept).reduce(
		(total, rows) => total + rows.length,
		0,
	);
	const draftCount = excerpt
		? keptCount - (kept[excerptIndex]?.length ?? 0) + selected.length
		: selected.length;
	const canKeep =
		selected.length > 0 &&
		selected.every((row) => row.title.trim()) &&
		draftCount <= journeyStepLimit;
	function startDraft(rows: DraftRows) {
		start(
			create(
				name,
				rows.map((row, index) => ({
					...row,
					needs: index ? [index - 1] : [],
				})),
				undefined,
				imported?.source,
			),
		);
	}
	function backToSource() {
		setExcluded([]);
		review(undefined);
	}
	function discardSource() {
		setImported(undefined);
		setExcerptIndex(0);
		setKept({});
	}
	function reviewDraft(
		draft: ReturnType<typeof parse>,
		selectManually = false,
	) {
		const rows = draft.rows.map((row) => ({
			...row,
			ref: excerpt ? `${excerpt.label} · ${row.ref}` : row.ref,
		}));
		setExcluded(selectManually ? rows.map((row) => row.ref) : []);
		review({ ...draft, rows });
	}
	return (
		<>
			<p>
				Use process instructions to build a personal journey. Check conditions
				and deadlines with the issuer. {copy.private}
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
						<span id="intake-source-type">Source type</span>
						<select
							aria-labelledby="intake-source-type"
							value={mode}
							disabled={keptCount > 0}
							onChange={(event) => {
								const value = event.target.value;
								if (
									value === "paste" ||
									value === "pdf" ||
									value === "official"
								)
									setMode(value);
								discardSource();
							}}
						>
							<option value="paste">Pasted instructions</option>
							<option value="pdf">PDF document</option>
							{canFetchOfficial() && (
								<option value="official">Official URL</option>
							)}
						</select>
					</label>
					{mode === "paste" ? (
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
					) : mode === "official" || mode === "pdf" ? (
						excerpt && imported ? (
							<>
								<label>
									<span id="intake-excerpt">Source excerpt</span>
									<select
										aria-labelledby="intake-excerpt"
										value={excerptIndex}
										onChange={(event) =>
											setExcerptIndex(Number(event.target.value))
										}
									>
										{imported.excerpts.map((part, index) => (
											<option key={part.label} value={index}>
												{part.label}
											</option>
										))}
									</select>
								</label>
								{imported.warning && <p role="status">{imported.warning}</p>}
								<p>Review each relevant excerpt and keep the steps you need.</p>
								<details>
									<summary>Read selected excerpt</summary>
									<pre>{excerpt.text}</pre>
								</details>
								<button
									type="button"
									className="outline"
									onClick={discardSource}
								>
									{keptCount
										? "Discard kept steps and change source"
										: "Change source"}
								</button>
							</>
						) : (
							<ImportInputs key={mode} mode={mode} done={setImported} />
						)
					) : null}
					{(mode === "paste" || excerpt) && (
						<button
							type="button"
							className="primary"
							disabled={!name.trim() || !instructions.trim()}
							onClick={() => {
								if (mode === "paste") reviewDraft(parse(raw));
								else
									reviewDraft(
										readSelection(
											instructions,
											JSON.stringify({
												lines: instructions
													.split("\n")
													.map((_, index) => index + 1),
											}),
										),
										true,
									);
							}}
						>
							{mode === "paste" ? "Review steps" : "Choose lines manually"}{" "}
							<ArrowRight />
						</button>
					)}
					{canUseLocalAI && (mode === "paste" || excerpt) && (
						<LocalRequest
							key={`${mode}:${excerptIndex}:${instructions}`}
							description={`Local AI can pick action lines from up to ${intakeLimit} characters. Only the selected text is sent to Ollama on this computer.`}
							label="Find steps with local AI"
							disabled={
								!name.trim() ||
								!instructions.trim() ||
								instructions.length > intakeLimit
							}
							request={async (signal) => {
								const draft = await localIntake(instructions, signal);
								if (!signal.aborted) {
									if (!draft.rows.length)
										return "No action lines were identified. Try another excerpt or choose lines manually.";
									reviewDraft(draft);
								}
							}}
							success="Review the proposed steps."
							recover={async () =>
								mode === "paste"
									? "Local AI could not read these instructions. Retry or use numbered lines and Review steps."
									: "Local AI could not read this excerpt. Retry or choose lines manually."
							}
						/>
					)}
					{excerpt && keptCount > 0 && (
						<section aria-label="Kept steps">
							<p role="status">
								{keptCount} of {journeyStepLimit} possible steps kept.
							</p>
							{Object.entries(kept).map(([index, rows]) => (
								<div className="actions" key={index}>
									<button
										type="button"
										className="outline"
										onClick={() => {
											setExcerptIndex(Number(index));
											review({ rows, omitted: 0 });
										}}
									>
										Edit {rows.length} kept steps from{" "}
										{imported?.excerpts[Number(index)].label}
									</button>
									<button
										type="button"
										className="outline"
										onClick={() => {
											const remaining = { ...kept };
											delete remaining[Number(index)];
											setKept(remaining);
										}}
									>
										Remove steps from {imported?.excerpts[Number(index)].label}
									</button>
								</div>
							))}
							<button
								type="button"
								className="primary"
								disabled={!name.trim()}
								onClick={() => startDraft(Object.values(kept).flat())}
							>
								Start journey with kept steps
							</button>
						</section>
					)}
				</>
			) : (
				<>
					<p role="status">
						{preview.rows.length - excluded.length} steps selected ·{" "}
						{preview.omitted} lines skipped. Review the order, conditions and
						deadlines before continuing. Your steps are unverified.
					</p>
					{draftCount > journeyStepLimit && (
						<p role="alert">
							A journey can have up to {journeyStepLimit} steps. Clear some
							selections to continue.
						</p>
					)}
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
						<button type="button" className="outline" onClick={backToSource}>
							Edit input
						</button>
						{excerpt && (
							<button
								type="button"
								className="outline"
								disabled={!canKeep}
								onClick={() => {
									setKept({ ...kept, [excerptIndex]: selected });
									backToSource();
								}}
							>
								Keep steps and review another excerpt
							</button>
						)}
						<button
							type="button"
							className="primary"
							disabled={!name.trim() || !canKeep}
							onClick={() =>
								startDraft(
									excerpt
										? Object.values({
												...kept,
												[excerptIndex]: selected,
											}).flat()
										: selected,
								)
							}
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
	const template = verifiedTemplate(j.id);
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
					{template && (
						<VerifiedSource template={template} reference={j.rows[i].ref} />
					)}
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

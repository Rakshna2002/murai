import { ExternalLink } from "lucide-react";
import { useRef } from "react";
import { matchingText, scholarshipAlertText } from "./content";
import type { currentFollowedScholarships } from "./scholarship-follows";
import type { currentMatchingScholarships } from "./scholarship-eligibility";
import type { ScholarshipCheckControls } from "./ScholarshipRequirements";

export type ScholarshipFollowControls = {
	ids: readonly string[];
	busy: boolean;
	error: string;
	change: (id: string, shouldFollow: boolean) => void;
};

export function ScholarshipAlerts({
	entries,
	follows,
	search,
	checks,
	matches,
}: {
	entries: ReturnType<typeof currentFollowedScholarships>;
	follows: ScholarshipFollowControls;
	search: () => void;
	checks: ScholarshipCheckControls;
	matches: ReturnType<typeof currentMatchingScholarships>;
}) {
	const introduction = useRef<HTMLParagraphElement>(null);
	return (
		<>
			<p ref={introduction} tabIndex={-1}>
				{scholarshipAlertText.privacy}
			</p>
			{follows.error && <p role="alert">{follows.error}</p>}
			{checks.error && <p role="alert">{checks.error}</p>}
			<label className="task">
				<input
					type="checkbox"
					checked={checks.value.alerts}
					disabled={checks.busy}
					aria-describedby="matching-alert-privacy"
					onChange={(event) =>
						checks.change({ kind: "alerts", enabled: event.target.checked })
					}
				/>
				{matchingText.alertOptIn}
			</label>
			<p id="matching-alert-privacy">{matchingText.alertHint}</p>
			<button
				type="button"
				disabled={
					checks.busy ||
					(!checks.value.alerts && !Object.keys(checks.value.answers).length)
				}
				onClick={() => checks.change({ kind: "clear" })}
			>
				{matchingText.clear}
			</button>
			{checks.value.alerts && (
				<>
					<h3>New matches</h3>
					{matches.length === 0 && <p>{matchingText.alertEmpty}</p>}
					{matches.map(({ template, status }) => (
						<article className="verified-card" key={template.id}>
							<h4>{template.name}</h4>
							<p>{status.detail}</p>
							<a
								className="source"
								href={status.url ?? template.sourceUrl}
								target="_blank"
								rel="noreferrer"
							>
								Check application dates <ExternalLink size={16} />
							</a>
						</article>
					))}
				</>
			)}
			<h3>Followed scholarships</h3>
			{entries.length === 0 ? (
				<>
					{!follows.error && (
						<p>
							{follows.busy
								? scholarshipAlertText.loading
								: scholarshipAlertText.empty}
						</p>
					)}
					<button type="button" className="primary" onClick={search}>
						Find scholarships
					</button>
				</>
			) : (
				entries.map(({ template, status }) => (
					<article className="verified-card" key={template.id}>
						<h3>{template.name}</h3>
						<p>
							<strong className="discovery-status" data-status={status.key}>
								{status.label}
							</strong>{" "}
							{status.detail}
						</p>
						<a
							className="source"
							href={status.url ?? template.sourceUrl}
							target="_blank"
							rel="noreferrer"
						>
							{status.url
								? "Check application dates"
								: "Read provider guidance"}{" "}
							<ExternalLink size={16} />
						</a>
						<button
							type="button"
							disabled={follows.busy}
							onClick={() => {
								introduction.current?.focus();
								follows.change(template.id, false);
							}}
						>
							Unfollow {template.name}
						</button>
					</article>
				))
			)}
		</>
	);
}

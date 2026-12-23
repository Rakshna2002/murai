import { ExternalLink } from "lucide-react";
import { useRef } from "react";
import { scholarshipAlertText } from "./content";
import type { currentFollowedScholarships } from "./scholarship-follows";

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
}: {
	entries: ReturnType<typeof currentFollowedScholarships>;
	follows: ScholarshipFollowControls;
	search: () => void;
}) {
	const introduction = useRef<HTMLParagraphElement>(null);
	return (
		<>
			<p ref={introduction} tabIndex={-1}>
				{scholarshipAlertText.privacy}
			</p>
			{follows.error && <p role="alert">{follows.error}</p>}
			{entries.length === 0 ? (
				<>
					<p>
						{follows.busy
							? scholarshipAlertText.loading
							: scholarshipAlertText.empty}
					</p>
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

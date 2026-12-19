import { useRef, useState } from "react";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import type { Journey } from "./engine";
import {
	applicationStatus,
	formatCalendarDay,
} from "./scholarship-availability";
import {
	findScholarships,
	scholarshipFit,
	type Funding,
	type StudyLevel,
} from "./scholarship-discovery";
import {
	sourcesReviewedOn,
	verifiedTemplate,
	type VerifiedTemplate,
} from "./verified-journeys";

const levelOptions: { value: StudyLevel; label: string }[] = [
	{ value: "any", label: "Use the level in my goal" },
	{ value: "diploma", label: "Diploma" },
	{ value: "undergraduate", label: "Undergraduate" },
	{ value: "postgraduate", label: "Postgraduate" },
	{ value: "doctoral", label: "Doctoral" },
];
const levelLabels = {
	any: "",
	diploma: "diploma",
	undergraduate: "undergraduate",
	postgraduate: "postgraduate",
	doctoral: "doctoral",
};

export function ScholarshipDiscovery({
	journeys,
	choose,
}: {
	journeys: Journey[];
	choose: (template: VerifiedTemplate) => void;
}) {
	const [goal, setGoal] = useState("");
	const [level, setLevel] = useState<StudyLevel>("any");
	const [funding, setFunding] = useState<Funding | "All">("All");
	const [openOnly, setOpenOnly] = useState(false);
	const [result, setResult] = useState<ReturnType<typeof findScholarships>>();
	const fundingSelect = useRef<HTMLSelectElement>(null);
	const filtersApplied = funding !== "All" || openOnly;
	const matches = result?.matches
		.map((entry) => ({
			entry,
			status: applicationStatus(
				entry.templateId,
				undefined,
				entry.windowPurpose,
			),
		}))
		.filter(
			({ entry, status }) =>
				(funding === "All" || entry.funding === funding) &&
				(!openOnly || status.key === "open"),
		)
		.sort(
			(a, b) =>
				Number(b.status.key === "open") - Number(a.status.key === "open"),
		);
	return (
		<>
			<p>
				Search Murai’s reviewed India catalog by career or course. Matches show
				a possible course fit. Check eligibility and application availability
				with the provider. Your search stays in this browser.
			</p>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					setResult(findScholarships(goal, level));
				}}
			>
				<label>
					Career or program
					<input
						type="search"
						value={goal}
						maxLength={120}
						required
						placeholder="e.g. I want to study BSc Nursing"
						onChange={(event) => {
							setGoal(event.target.value);
							setResult(undefined);
						}}
					/>
				</label>
				<label htmlFor="discovery-level">Study level</label>
				<select
					id="discovery-level"
					value={level}
					onChange={(event) => {
						const chosen = levelOptions.find(
							(option) => option.value === event.target.value,
						);
						if (chosen) {
							setLevel(chosen.value);
							if (result) setResult(findScholarships(goal, chosen.value));
						}
					}}
				>
					{levelOptions.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
				<button className="primary" type="submit" disabled={!goal.trim()}>
					<Search size={16} /> Search scholarships
				</button>
			</form>
			{result && (
				<>
					<label htmlFor="discovery-funding">Funding type</label>
					<select
						id="discovery-funding"
						ref={fundingSelect}
						value={funding}
						onChange={(event) => {
							const chosen = event.target.value;
							if (
								chosen === "All" ||
								chosen === "Government" ||
								chosen === "Private"
							)
								setFunding(chosen);
						}}
					>
						<option value="All">Government and private</option>
						<option>Government</option>
						<option>Private</option>
					</select>
					<label className="task">
						<input
							type="checkbox"
							checked={openOnly}
							onChange={(event) => setOpenOnly(event.target.checked)}
						/>
						Open applications only
					</label>
					<p role="status">
						{matches?.length ?? 0} {matches?.length === 1 ? "match" : "matches"}
						{result.subject ? ` for ${result.subject}` : ""}
						{result.level !== "any" ? ` · ${levelLabels[result.level]}` : ""}.
					</p>
					{!result.subject && (
						<p>
							Try a course name such as nursing, engineering, law or commerce.
						</p>
					)}
					{result.subject &&
						!matches?.length &&
						(result.matches.length > 0 && filtersApplied ? (
							<>
								<p>No matches with these funding or availability filters.</p>
								<button
									type="button"
									onClick={() => {
										setFunding("All");
										setOpenOnly(false);
										fundingSelect.current?.focus();
									}}
								>
									Clear funding and availability filters
								</button>
							</>
						) : (
							<p>No catalog matches for this course and study level.</p>
						))}
					{result.subject &&
						matches?.map(({ entry, status }) => {
							const template = verifiedTemplate(entry.templateId);
							if (!template || !result.subject) return null;
							const saved = journeys.some(
								(journey) => journey.id === template.id,
							);
							return (
								<article className="verified-card" key={template.id}>
									<span className="eyebrow">{entry.funding}</span>
									<h3>{template.name}</h3>
									<p>
										<strong
											className="discovery-status"
											data-status={status.key}
										>
											{status.label}
										</strong>{" "}
										{status.detail}
									</p>
									<p>{scholarshipFit(entry, result.subject, result.level)}</p>
									<p>{entry.requirements}</p>
									{entry.availabilityContext && (
										<p>{entry.availabilityContext}</p>
									)}
									<p>
										Source checked{" "}
										{template.sourceReviewedOn ?? sourcesReviewedOn}.
									</p>
									{status.url && status.reviewedOn && (
										<a
											className="source"
											href={status.url}
											target="_blank"
											rel="noreferrer"
										>
											Application status source · checked{" "}
											{formatCalendarDay(status.reviewedOn)}{" "}
											<ExternalLink size={16} />
										</a>
									)}
									<a
										className="source"
										href={template.sourceUrl}
										target="_blank"
										rel="noreferrer"
									>
										Read provider guidance <ExternalLink size={16} />
									</a>
									<button
										type="button"
										className="outline"
										disabled={!saved && journeys.length >= 50}
										onClick={() => choose(template)}
									>
										{saved ? "Resume" : "Start"} {template.name}{" "}
										<ArrowRight size={16} />
									</button>
								</article>
							);
						})}
				</>
			)}
		</>
	);
}

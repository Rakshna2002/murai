import { useRef, useState } from "react";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import type { Journey } from "./engine";
import { matchingText, scholarshipAlertText } from "./content";
import type { ScholarshipFollowControls } from "./ScholarshipAlerts";
import { canFollowScholarship } from "./scholarship-follows";
import {
	applicationStatus,
	formatCalendarDay,
} from "./scholarship-availability";
import {
	findScholarships,
	findSchoolScholarships,
	scholarshipFit,
	type Funding,
	type StudyLevel,
} from "./scholarship-discovery";
import {
	sourcesReviewedOn,
	verifiedTemplate,
	type VerifiedTemplate,
} from "./verified-journeys";
import { regionalPortals, stateNames } from "./school-scholarships";
import {
	ScholarshipRequirements,
	type ScholarshipCheckControls,
} from "./ScholarshipRequirements";
import {
	ReturnToStudy,
	returnSituations,
	type ReturnSituation,
} from "./ReturnToStudy";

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
	follows,
	checks,
}: {
	journeys: Journey[];
	choose: (template: VerifiedTemplate) => void;
	follows: ScholarshipFollowControls;
	checks: ScholarshipCheckControls;
}) {
	const [goal, setGoal] = useState("");
	const [level, setLevel] = useState<StudyLevel>("any");
	const [funding, setFunding] = useState<Funding | "All">("All");
	const [openOnly, setOpenOnly] = useState(false);
	const [disabilityFirst, setDisabilityFirst] = useState(false);
	const [result, setResult] = useState<ReturnType<typeof findScholarships>>();
	const [mode, setMode] = useState("college");
	const [returnStage, setReturnStage] = useState("school");
	const [situation, setSituation] = useState<ReturnSituation>("start");
	const [schoolClass, setSchoolClass] = useState(8);
	const [state, setState] = useState("");
	const school =
		mode === "school" || (mode === "returning" && returnStage === "school");
	const regionalPortal = regionalPortals[state];
	function search(currentState = state) {
		setResult(
			school
				? {
						subject: undefined,
						level: "any",
						matches: findSchoolScholarships(schoolClass, currentState),
					}
				: findScholarships(goal, level, currentState),
		);
	}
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
				(disabilityFirst
					? Number(!!b.entry.disabilityFunding) -
						Number(!!a.entry.disabilityFunding)
					: 0) ||
				Number(b.status.key === "open") - Number(a.status.key === "open"),
		);
	return (
		<>
			{follows.error && <p role="alert">{follows.error}</p>}
			{checks.error && <p role="alert">{checks.error}</p>}
			<label>
				{matchingText.mode}
				<select
					value={mode}
					onChange={(event) => {
						setMode(event.target.value);
						setResult(undefined);
					}}
				>
					<option value="college">{matchingText.college}</option>
					<option value="school">{matchingText.school}</option>
					<option value="returning">{matchingText.returning}</option>
				</select>
			</label>
			{mode === "returning" && (
				<>
					<label>
						{matchingText.returnStage}
						<select
							value={returnStage}
							onChange={(event) => {
								setReturnStage(event.target.value);
								setResult(undefined);
							}}
						>
							<option value="school">{matchingText.returnSchool}</option>
							<option value="college">{matchingText.returnCollege}</option>
						</select>
					</label>
					<label>
						{matchingText.returnSituation}
						<select
							value={situation}
							onChange={(event) => {
								const chosen = returnSituations.find(
									(item) => item.id === event.target.value,
								);
								if (chosen) setSituation(chosen.id);
							}}
						>
							{returnSituations.map((item) => (
								<option key={item.id} value={item.id}>
									{item.label}
								</option>
							))}
						</select>
					</label>
					<ReturnToStudy school={school} situation={situation} />
				</>
			)}
			<form
				onSubmit={(event) => {
					event.preventDefault();
					search();
				}}
			>
				<label>
					{matchingText.state}
					<select
						value={state}
						aria-describedby="discovery-state-hint"
						onChange={(event) => {
							const selected = event.target.value;
							setState(selected);
							if (result) search(selected);
						}}
					>
						<option value="">Choose a state (optional)</option>
						{stateNames.map((name) => (
							<option key={name}>{name}</option>
						))}
					</select>
				</label>
				<p id="discovery-state-hint">{matchingText.stateHint}</p>
				{school ? (
					<label>
						{matchingText.schoolClass}
						<select
							value={schoolClass}
							onChange={(event) => {
								setSchoolClass(Number(event.target.value));
								setResult(undefined);
							}}
						>
							{Array.from({ length: 12 }, (_, index) => index + 1).map(
								(value) => (
									<option key={value} value={value}>
										Class {value}
									</option>
								),
							)}
						</select>
					</label>
				) : (
					<>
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
									if (result)
										setResult(findScholarships(goal, chosen.value, state));
								}
							}}
						>
							{levelOptions.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
					</>
				)}
				<button
					className="primary"
					type="submit"
					disabled={!school && !goal.trim()}
				>
					<Search size={16} />{" "}
					{school ? matchingText.browse : "Search scholarships"}
				</button>
			</form>
			{result && (
				<>
					{state && (
						<p>
							{matchingText.gap}{" "}
							<a
								href={
									regionalPortal ??
									"https://scholarships.gov.in/All-Scholarships"
								}
								target="_blank"
								rel="noreferrer"
							>
								{regionalPortal
									? `${state} official guidance`
									: "National Scholarship Portal"}
							</a>
						</p>
					)}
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
					<label className="task">
						<input
							type="checkbox"
							checked={disabilityFirst}
							onChange={(event) => setDisabilityFirst(event.target.checked)}
							aria-describedby="disability-priority-description"
						/>
						{scholarshipAlertText.priority}
					</label>
					<p id="disability-priority-description">
						{scholarshipAlertText.priorityDescription}
					</p>
					{matches?.some(({ entry }) =>
						canFollowScholarship(entry.templateId),
					) && <p>{scholarshipAlertText.privacy}</p>}
					<p role="status">
						{matches?.length ?? 0} {matches?.length === 1 ? "match" : "matches"}
						{result.subject ? ` for ${result.subject}` : ""}
						{result.level !== "any" ? ` · ${levelLabels[result.level]}` : ""}.
					</p>
					{!school && !result.subject && (
						<p>
							Try a course name such as nursing, engineering, law or commerce.
						</p>
					)}
					{(school || result.subject) &&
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
							<p>No catalog matches for this study route.</p>
						))}
					{matches?.map(({ entry, status }) => {
						const template = verifiedTemplate(entry.templateId);
						if (!template) return null;
						const saved = journeys.some(
							(journey) => journey.id === template.id,
						);
						const following = follows.ids.includes(template.id);
						return (
							<article className="verified-card" key={template.id}>
								<span className="eyebrow">{entry.funding}</span>
								<h3>{template.name}</h3>
								<p>
									<strong className="discovery-status" data-status={status.key}>
										{status.label}
									</strong>{" "}
									{status.detail}
								</p>
								<p>
									{result.subject
										? scholarshipFit(entry, result.subject, result.level)
										: entry.courseFit}
								</p>
								<p>{entry.requirements}</p>
								<ScholarshipRequirements id={template.id} checks={checks} />
								{disabilityFirst && entry.disabilityFunding && (
									<p>{scholarshipAlertText.priorityReason}</p>
								)}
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
								{canFollowScholarship(template.id) && (
									<button
										type="button"
										disabled={follows.busy}
										aria-label={`${following ? "Unfollow" : "Follow"} ${template.name}`}
										onClick={() => follows.change(template.id, !following)}
									>
										{following ? "Unfollow" : "Follow for alerts"}
									</button>
								)}
							</article>
						);
					})}
				</>
			)}
		</>
	);
}

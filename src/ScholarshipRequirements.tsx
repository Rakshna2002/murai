import { matchingText } from "./content";
import {
	checkScholarship,
	eligibilityKey,
	eligibilityRules,
	type LocalScholarshipChecks,
	type ScholarshipCheckChange,
} from "./scholarship-eligibility";

export type ScholarshipCheckControls = {
	value: LocalScholarshipChecks;
	busy: boolean;
	error: string;
	change: (change: ScholarshipCheckChange) => void;
};

export function ScholarshipRequirements({
	id,
	checks,
}: {
	id: string;
	checks: ScholarshipCheckControls;
}) {
	const rules = eligibilityRules[id];
	if (!rules) return null;
	const status = checkScholarship(id, checks.value.answers);
	return (
		<details className="scholarship-check">
			<summary>{matchingText.checkTitle}</summary>
			<p>{matchingText.checkPrivacy}</p>
			{Object.entries(rules.required).map(([field, statement]) => {
				const key = eligibilityKey(id, rules.version, field);
				return (
					<label key={key}>
						{statement}
						<select
							value={checks.value.answers[key] ?? ""}
							disabled={checks.busy}
							onChange={(event) => {
								const answer = event.target.value;
								checks.change({
									kind: "answer",
									key,
									answer:
										answer === "yes" || answer === "no" ? answer : undefined,
								});
							}}
						>
							<option value="">Skip / unsure</option>
							<option value="yes">Yes</option>
							<option value="no">No</option>
						</select>
					</label>
				);
			})}
			<p role="status">
				{status === "matches" && matchingText.checkMatched}
				{status === "mismatch" && matchingText.checkMismatch}
				{status === "unknown" && matchingText.checkUnknown}
			</p>
			{rules.selection && <p>{rules.selection}</p>}
			<p>{matchingText.checkBoundary}</p>
			<a href={rules.url} target="_blank" rel="noreferrer">
				{rules.label}
			</a>
		</details>
	);
}

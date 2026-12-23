import { matchingText as copy } from "./content";
import { schoolSources } from "./school-scholarships";

export type ReturnSituation = "start" | "interrupted" | "exams" | "renewal";
export const returnSituations: readonly {
	id: ReturnSituation;
	label: string;
}[] = [
	{ id: "start", label: copy.returnNotStarted },
	{ id: "interrupted", label: copy.returnInterrupted },
	{ id: "exams", label: copy.returnExams },
	{ id: "renewal", label: copy.returnRenewal },
];

export function ReturnToStudy({
	school,
	situation,
}: {
	school: boolean;
	situation: ReturnSituation;
}) {
	const guidance = school
		? situation === "exams"
			? copy.returnSchoolExam
			: copy.returnSchoolStart
		: situation === "start"
			? copy.returnCollegeStart
			: copy.returnCollegeResume;
	return (
		<section className="verified-card">
			<h3>{copy.returnTitle}</h3>
			<p>{guidance}</p>
			{school ? (
				<>
					<a
						className="source"
						href={schoolSources.nios}
						target="_blank"
						rel="noreferrer"
					>
						NIOS readmission and credit transfer guidance
					</a>
					<a
						className="source"
						href={schoolSources.niosAdmission}
						target="_blank"
						rel="noreferrer"
					>
						Check current NIOS admission notices
					</a>
				</>
			) : (
				<a href={schoolSources.ugc} target="_blank" rel="noreferrer">
					UGC credit framework for higher education
				</a>
			)}
			{situation === "renewal" && <p>{copy.returnRenewalHelp}</p>}
			<h4>{copy.returnFunding}</h4>
			<p>{copy.returnFundingHint}</p>
		</section>
	);
}

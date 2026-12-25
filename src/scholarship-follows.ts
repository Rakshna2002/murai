import {
	applicationStatus,
	indiaCalendarDay,
} from "./scholarship-availability";
import { scholarshipOpportunity } from "./scholarship-discovery";
import { verifiedTemplate } from "./verified-journeys";

export function canFollowScholarship(id: string) {
	const entry = scholarshipOpportunity(id);
	return Boolean(entry && !entry.windowPurpose && verifiedTemplate(id));
}

export function normalizeScholarshipFollows(value: unknown) {
	if (!Array.isArray(value)) return [];
	return [
		...new Set(
			value.filter(
				(item): item is string =>
					typeof item === "string" && canFollowScholarship(item),
			),
		),
	];
}

export function currentFollowedScholarships(
	ids: readonly string[],
	today = indiaCalendarDay(),
) {
	return ids
		.flatMap((id) => {
			const template = verifiedTemplate(id);
			if (!template || !canFollowScholarship(id)) return [];
			return [{ template, status: applicationStatus(id, today) }];
		})
		.sort(
			(a, b) =>
				Number(b.status.key === "open") - Number(a.status.key === "open"),
		);
}

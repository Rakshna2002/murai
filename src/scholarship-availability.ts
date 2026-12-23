import reviewedEvidence from "../data/scholarship-status.json" with {
	type: "json",
};

type ApplicationEvidence = { reviewedOn: string } & (
	| { kind: "window"; starts: string; ends: string; url: string }
	| { kind: "deadline"; ends: string; url: string }
	| { kind: "rolling"; url: string }
);
const evidence = reviewedEvidence as Partial<
	Record<string, ApplicationEvidence>
>;

const indiaDate = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Kolkata",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});
export function indiaCalendarDay(now = new Date()) {
	const parts = indiaDate.formatToParts(now);
	const get = (type: Intl.DateTimeFormatPartTypes) =>
		parts.find((part) => part.type === type)?.value;
	return `${get("year")}-${get("month")}-${get("day")}`;
}
export function formatCalendarDay(day: string) {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "UTC",
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(new Date(`${day}T00:00:00Z`));
}

export function openedRecently(templateId: string, today: string) {
	const listing = evidence[templateId];
	if (listing?.kind !== "window") return false;
	const elapsed = Date.parse(today) - Date.parse(listing.starts);
	return elapsed >= 0 && elapsed < 14 * 86400000;
}

export function applicationStatus(
	templateId: string,
	today = indiaCalendarDay(),
	windowPurpose?: "award-paperwork",
) {
	const listing = evidence[templateId];
	const source = { url: listing?.url, reviewedOn: listing?.reviewedOn };
	const uncertain = {
		key: "confirm",
		label: "Confirm with provider",
		detail:
			windowPurpose === "award-paperwork"
				? "Check the current NSP paperwork window."
				: "Check the provider’s current application window.",
		...source,
	} as const;
	if (!listing || today < listing.reviewedOn) return uncertain;
	if (listing.kind !== "rolling" && today > listing.ends) {
		return {
			key: "closed",
			label: "Listed window closed",
			detail: `The listed deadline was ${formatCalendarDay(listing.ends)}. Check the provider for the next window.`,
			...source,
		} as const;
	}
	if (Date.parse(today) - Date.parse(listing.reviewedOn) > 14 * 86400000)
		return uncertain;
	if (listing.kind === "rolling") {
		return {
			key: "open",
			label: "Open year-round",
			detail:
				"The foundation accepts applications throughout its academic year.",
			...source,
		} as const;
	}
	if (listing.kind === "deadline") {
		return {
			...uncertain,
			detail: `The published deadline is ${formatCalendarDay(listing.ends)}. Confirm that applications are being accepted.`,
		};
	}
	if (today < listing.starts) {
		return {
			key: "upcoming",
			label: "Upcoming",
			detail: `The published opening date is ${formatCalendarDay(listing.starts)}.`,
			...source,
		} as const;
	}
	if (windowPurpose === "award-paperwork") {
		return {
			key: "paperwork",
			label: "Paperwork window open",
			detail: `The published NSP paperwork deadline is ${formatCalendarDay(listing.ends)}.`,
			...source,
		} as const;
	}
	return {
		key: "open",
		label: "Open",
		detail: `The published student application deadline is ${formatCalendarDay(listing.ends)}.`,
		...source,
	} as const;
}

import { nspCatalogUrl } from "./additional-scholarships";

export const statusReviewedOn = "2026-12-19";
const confirmAfter = "2027-01-02";
const nspDeadline = "2026-12-31";

type ApplicationEvidence =
	| { kind: "window"; starts: string; ends: string; url: string }
	| { kind: "deadline"; ends: string; url: string }
	| { kind: "rolling"; url: string };
const nspWindow = (starts: string): ApplicationEvidence => ({
	kind: "window",
	starts,
	ends: nspDeadline,
	url: nspCatalogUrl,
});
const evidence: Partial<Record<string, ApplicationEvidence>> = {
	"verified-csss-v1": nspWindow("2026-06-02"),
	"verified-swanath-v1": nspWindow("2026-06-01"),
	"verified-pragati-v1": nspWindow("2026-06-01"),
	"verified-saksham-v1": nspWindow("2026-06-01"),
	"verified-ugc-pg-v1": nspWindow("2026-09-16"),
	"verified-hdfc-ecss-v1": {
		kind: "deadline",
		ends: "2026-12-15",
		url: "https://www.parivartanecss.com/",
	},
	"verified-jindal-v1": {
		kind: "rolling",
		url: "https://app.sitaramjindalfoundation.org/Student/FAQ",
	},
};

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

export function applicationStatus(
	templateId: string,
	today = indiaCalendarDay(),
) {
	const listing = evidence[templateId];
	const uncertain = {
		key: "confirm",
		label: "Confirm with provider",
		detail: "Check the provider’s current application window.",
		url: listing?.url,
	} as const;
	if (!listing || today < statusReviewedOn) return uncertain;
	if (listing.kind !== "rolling" && today > listing.ends) {
		return {
			key: "closed",
			label: "Listed window closed",
			detail: `The listed deadline was ${formatCalendarDay(listing.ends)}. Check the provider for the next window.`,
			url: listing.url,
		} as const;
	}
	if (today > confirmAfter) return uncertain;
	if (listing.kind === "rolling") {
		return {
			key: "open",
			label: "Open year-round",
			detail:
				"The foundation accepts applications throughout its academic year.",
			url: listing.url,
		} as const;
	}
	if (listing.kind === "deadline") return uncertain;
	if (today < listing.starts) {
		return {
			key: "upcoming",
			label: "Upcoming",
			detail: `The published opening date is ${formatCalendarDay(listing.starts)}.`,
			url: listing.url,
		} as const;
	}
	return {
		key: "open",
		label: "Open",
		detail: `The published student application deadline is ${formatCalendarDay(listing.ends)}.`,
		url: listing.url,
	} as const;
}

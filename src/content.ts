export const url =
	"https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP2526.pdf";
export const steps = [
	[
		"Check eligibility",
		"Review all fresh application criteria in the archived FAQ. Check your board percentile, course, income and other aid before continuing.",
		"Q1",
		["Read the full criteria", "Identify any eligibility questions"],
	],
	[
		"Complete registration",
		"Review One-Time Registration (OTR) on the National Scholarship Portal. Keep personal details on the official portal.",
		"Q11–13",
		["Review phone and identity requirements", "Check your OTR status"],
	],
	[
		"Gather documents",
		"Get your documents ready for a fresh application. Check each item as you go.",
		"Q19",
		["Class 12 mark sheet", "Family income certificate"],
	],
	[
		"Fill out application",
		"Review the Post-Matric selection, domicile, academic details and scheme. Match the institution by AISHE code before final submission.",
		"Q14–18",
		["Check application details", "Verify the institution code"],
	],
	[
		"Review & submit",
		"Check the form and uploads before submission. The FAQ rules out correcting the wrong institution after final submission. Murai never submits forms.",
		"Q18–22",
		["Review all entries and uploads", "Review final submission rules"],
	],
	[
		"Track verification",
		"Review the status under My Application. Check with your institute about verification before the applicable cutoff. No current deadline is established here.",
		"Q23, Q32",
		["Check application status", "Review verification requirements"],
	],
] as const;
export const categories = [
	"Missing prerequisite",
	"Eligibility question",
	"Document issue",
	"Portal problem",
	"Missed deadline",
	"Administrative delay",
	"Unclear instructions",
	"Other or uncertain",
	"Wrong institution after submission",
	"Rejected application",
	"Defective application",
	"Forgotten OTR",
];
export const extras = [
	"Category or caste certificate for reserved categories",
	"Disability certificate if applicable",
];
export const fields = [
	"Goal",
	"Current step",
	"Blocker",
	"Already tried",
	"Still unclear",
	"Source",
	"Help requested",
	"Optional context",
];
export const copy = {
	archive: "Practice journey · 2025–26",
	archiveNotice:
		"This walkthrough uses archived rules for college and university students. Check the current notice before taking action. Completion here records practice only.",
	private: "Avoid names, IDs, contact details and financial information.",
	memory: "Session only",
	saved: "Saved on this device",
	blocked: "Needs help",
	current: "In progress",
	done: "Completed",
	later: "Upcoming",
	unknown:
		"No documented route for this situation here. Ask the responsible institution to confirm what is possible before acting.",
};

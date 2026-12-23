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

export const accountText = {
	about:
		"Use an email code to move progress for verified journeys between devices. Murai transfers each journey’s version and completed step count. Notes, documents, personal journeys and search text stay on this device.",
	checking: "Checking sign-in…",
	busy: "Working…",
	signedIn: "Signed in for this tab.",
	signedOut: "Signed out. Device journeys are still available.",
	session: "Sign-in lasts until you sign out, reload or close this tab.",
	codeSent: "Check your email for a sign-in code.",
	codeSendError: "The code could not be sent. Check the address and try again.",
	codeVerifyError:
		"The code could not be verified. Check it or request another code.",
	signOutError:
		"Sign-out could not be confirmed. Close the tab to end this tab’s session.",
	checked: "Account copy checked.",
	readError: "Could not read the account copy. Try checking it again.",
	changedElsewhere:
		"The account copy changed on another device. Check it again before trying to save.",
	saved: "Progress saved to your account.",
	erased: "Account progress erased.",
	writeError:
		"The change could not be confirmed. Check the account copy before trying again.",
};

export const scholarshipAlertText = {
	title: "Scholarship alerts",
	priority: "Prioritize scholarships for students with disabilities",
	priorityDescription:
		"This changes the order for this search. Check the provider’s requirements to see if you qualify.",
	priorityReason:
		"Shown first because you prioritized disability-related funding.",
	privacy:
		"Follows are saved in this browser. Alerts appear here when reviewed dates show an application is open.",
	empty:
		"Follow a scholarship from your search results to see its application status here.",
	loading: "Loading scholarship follows…",
	readError: "Could not load scholarship follows on this device.",
	saveError: "Could not update scholarship follows. Please try again.",
};

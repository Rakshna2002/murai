import { additionalScholarshipTemplates } from "./additional-scholarships";
import { expandedScholarshipTemplates } from "./expanded-scholarships";
import { schoolTemplates } from "./school-scholarships";

type VerifiedStep = {
	title: string;
	detail: string;
	ref: string;
	recovery?: { category: number; detail: string };
};

export type VerifiedTemplate = {
	id: string;
	name: string;
	jurisdiction: string;
	authority: string;
	overview: string;
	sourceUrl: string;
	sourceLabel: string;
	sha256?: string;
	sourceReviewedOn?: string;
	portalUrl: string;
	steps: VerifiedStep[];
};

export const sourcesReviewedOn = "19 December 2026";

// Keep existing versions addressable for saved journeys. Give changed instructions a new ID.
export const verifiedTemplates: readonly VerifiedTemplate[] = [
	{
		id: "verified-csss-v1",
		name: "PM-USP CSSS · Fresh application",
		jurisdiction: "Central",
		authority: "Ministry of Education · Department of Higher Education",
		overview:
			"College and university scholarship. The current portal listing links to a 2025–26 FAQ. Check the current scheme notice before acting.",
		sourceUrl:
			"https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf",
		sourceLabel: "PM-USP CSSS FAQ, 2025–26",
		sha256: "6f45193573e170b603e05d76ac671f8c0a2d299b4a46e8dc841cfab7761ac4eb",
		portalUrl: "https://scholarships.gov.in/All-Scholarships",
		steps: [
			{
				title: "Review the current CSSS notice",
				ref: "FAQ Q1 · Current scheme listing",
				detail:
					"Find CSSS under the Department of Higher Education. Check the current fresh-application criteria, documents and dates before preparing an application.",
			},
			{
				title: "Prepare your NSP registration",
				ref: "FAQ Q11–14",
				detail:
					"Check that you have a National Scholarship Portal One-Time Registration number. Follow the current registration instructions on NSP if you need one.",
				recovery: {
					category: 11,
					detail:
						"The FAQ directs students who forgot their registration number to the recovery option on NSP. Follow the identity prompts on the official portal.",
				},
			},
			{
				title: "Prepare the fresh-application documents",
				ref: "FAQ Q14 and Q19",
				detail:
					"Compare the FAQ’s fresh-applicant checklist with the current upload requests on NSP. Check which documents apply to your application.",
			},
			{
				title: "Review the CSSS form before submission",
				ref: "FAQ Q14, Q18 and Q20–22",
				detail:
					"In Student Login, check your domicile and post-matric entry, select CSSS and verify the institution before submitting on NSP.",
			},
			{
				title: "Track your CSSS application",
				ref: "FAQ Q24–26",
				detail:
					"Check the status of your application in Student Login. Use the official scheme and portal contacts if you need clarification.",
			},
		],
	},
	{
		id: "verified-swanath-v1",
		name: "AICTE Swanath · Fresh application",
		jurisdiction: "Central",
		authority: "All India Council for Technical Education",
		overview:
			"Technical degree and diploma scholarship. Use the current AICTE notices on NSP for category requirements and application dates.",
		sourceUrl:
			"https://dte.nagaland.gov.in/wp-content/uploads/2026/10/Swanath-Scheme.pdf",
		sourceLabel: "AICTE Swanath FAQ",
		sha256: "97388939821559fe7bbb3f24d6620e36be8afefafc4383a361aaa3e5e1a68613",
		portalUrl: "https://scholarships.gov.in/All-Scholarships",
		steps: [
			{
				title: "Find your Swanath scheme listing",
				ref: "FAQ Q1–2 and Q16",
				detail:
					"Open the current AICTE listing on NSP. Choose the technical degree or diploma entry that applies and read the fresh-applicant requirements.",
			},
			{
				title: "Prepare evidence for your category",
				ref: "FAQ Q23 · Appendices I–III",
				detail:
					"Use the document checklist for your applicant category. Check with your institution about the study certificate and check the portal for the current document formats.",
			},
			{
				title: "Apply through the National Scholarship Portal",
				ref: "FAQ Q2 and Q16",
				detail:
					"Use the applicable Swanath entry to complete the online application. Verify the information and attachments on NSP before submitting.",
			},
			{
				title: "Follow up with your institution",
				ref: "FAQ Q17",
				detail:
					"Contact the institution if you spot a mistake after submission. Ask it about verification and forwarding before the date listed on NSP.",
				recovery: {
					category: 5,
					detail:
						"Ask your institution whether it has verified and forwarded the submitted application. Consult the NSP schedule for the current verification window.",
				},
			},
		],
	},
	{
		id: "verified-nagaland-v1",
		name: "Nagaland · Common Scholarship Portal",
		jurisdiction: "Nagaland",
		authority: "Government of Nagaland · Common Scholarship Portal",
		overview:
			"From registering on the state portal to confirming and tracking an application. Check the notice for your selected scheme.",
		sourceUrl: "https://scholarship.nagaland.gov.in/how-to-apply",
		sourceLabel: "Common Scholarship Portal application guide",
		sha256: "20bfe38c43781454e8676f3ced41aae1a499fb319eb299c8a9c6c19a530b7445",
		portalUrl: "https://scholarship.nagaland.gov.in/",
		steps: [
			{
				title: "Register your applicant account",
				ref: "Guide step 1",
				detail:
					"Use the state portal registration and verify your mobile number as directed there.",
			},
			{
				title: "Complete your application profile",
				ref: "Guide step 2",
				detail:
					"Complete the portal profile and check which documents it requests. Enter personal and banking details only on the official portal.",
			},
			{
				title: "Complete DigiLocker verification",
				ref: "Guide step 3",
				detail:
					"After saving your profile, follow the identity verification prompt and return to the scholarship portal.",
			},
			{
				title: "Fill in the selected scheme application",
				ref: "Guide steps 4–5",
				detail:
					"Select the scheme, applicant category, institution and course. Complete the fields and attachments requested by that scheme.",
			},
			{
				title: "Preview and submit on the state portal",
				ref: "Guide steps 6–7",
				detail:
					"Check the preview and fix errors before confirming. Keep the application reference in your own records.",
			},
			{
				title: "Follow the dashboard status",
				ref: "Guide step 8",
				detail:
					"Open the state portal dashboard and find the submitted application to see its latest status.",
			},
		],
	},
	{
		id: "verified-odisha-v1",
		name: "Odisha · State scholarship application",
		jurisdiction: "Odisha",
		authority: "Government of Odisha · State Scholarship Portal",
		overview:
			"Application preparation up to the portal preview. Check the selected scheme for submission instructions and dates.",
		sourceUrl: "https://scholarship.odisha.gov.in/website/how-to-apply",
		sourceLabel: "Odisha State Scholarship Portal application guide",
		sha256: "6ec484f4dfc5b6c58331328186d9ea11745ad9189f7b6621f51840fbd0daba52",
		portalUrl: "https://scholarship.odisha.gov.in/",
		steps: [
			{
				title: "Register or sign in on the Odisha portal",
				ref: "Guide steps 1–4",
				detail:
					"New applicants use the state portal registration. Returning applicants use the existing account. Keep identity and sign-in details on the state portal.",
			},
			{
				title: "Choose the department and scheme",
				ref: "Guide step 5",
				detail:
					"Select the administering department and the scholarship you intend to apply for. Review that scheme’s requirements.",
			},
			{
				title: "Prepare and save the form",
				ref: "Guide steps 6–7",
				detail:
					"Complete the required portal fields and check the document requests for your scheme. Save a draft if you need to return later.",
			},
			{
				title: "Review the completed form preview",
				ref: "Guide step 8",
				detail:
					"Check the preview and follow the instructions on your scheme’s portal page for any remaining submission steps.",
			},
		],
	},
	{
		id: "verified-kerala-v1",
		name: "Kerala · e-grantz post-matric application",
		jurisdiction: "Kerala",
		authority: "Government of Kerala · e-grantz",
		overview:
			"Student self-service for a post-matric application. Check scheme-specific instructions in Student Login.",
		sourceUrl: "https://egrantz.kerala.gov.in/Registration/get_allfaqs",
		sourceLabel: "Kerala e-grantz applicant FAQs",
		sha256: "6bf8548ec8dc5d8c7cdbfa2191767d5200a4fb2d974f43b8fdc16e9b80ceafed",
		portalUrl: "https://egrantz.kerala.gov.in/",
		steps: [
			{
				title: "Set up your e-grantz student account",
				ref: "FAQ · Registration and application steps",
				detail:
					"Use the state portal’s one-time registration for a new account, then open Student Login.",
			},
			{
				title: "Complete the student profile",
				ref: "FAQ · Application steps",
				detail:
					"Complete the profile inside Student Login and check that the required fields are filled.",
			},
			{
				title: "Add your qualification",
				ref: "FAQ · Application steps and missing schemes",
				detail:
					"Add your course or qualification before looking for applicable scholarships.",
				recovery: {
					category: 0,
					detail:
						"If the scholarship list is empty after you completed the profile, check whether your qualification was added in Student Login.",
				},
			},
			{
				title: "Review and apply for the selected scholarship",
				ref: "FAQ · Application steps and documents",
				detail:
					"Open the scholarship application in Student Login and check the scheme’s document list. Complete the online application for the chosen scheme.",
			},
			{
				title: "Use the portal to track the application",
				ref: "FAQ · Application status",
				detail:
					"Open the tracking option on the e-grantz home page and follow the portal prompts. Keep your identifying information on the official portal.",
			},
		],
	},
];

export const privateScholarshipTemplates: readonly VerifiedTemplate[] = [
	{
		id: "verified-hdfc-ecss-v1",
		name: "HDFC Bank Parivartan ECSS",
		jurisdiction: "Private · India",
		authority: "HDFC Bank Parivartan",
		overview:
			"Prepare for the applicable college or diploma route. The listed 2026–27 deadline has passed. Check the provider for the next intake.",
		sourceUrl: "https://www.parivartanecss.com/",
		sourceLabel: "Parivartan ECSS program instructions",
		sha256: "8d01a614a006f7d55c54cd8563e06916bd3c026e5e391df687c50528657f54e8",
		portalUrl: "https://www.parivartanecss.com/",
		steps: [
			{
				title: "Check the current ECSS intake",
				ref: "Program page · Deadline and eligibility",
				detail:
					"Open the provider page and choose the route that matches your level. Review the eligibility and next published application window before submitting anything.",
			},
			{
				title: "Prepare your evidence privately",
				ref: "Program page · Documents",
				detail:
					"Use the checklist for your selected route. Confirm the correct academic year for admission and marks documents with the provider.",
			},
			{
				title: "Use the provider application when open",
				ref: "Program page · Application Process",
				detail:
					"Follow the provider’s application link for your level. Complete the form and review the attachments and preview on the application site.",
			},
		],
	},
	{
		id: "verified-reliance-ug-v1",
		name: "Reliance Foundation Undergraduate Scholarship",
		jurisdiction: "Private · India",
		authority: "Reliance Foundation",
		overview:
			"For first-year undergraduate students across subject streams. Check the current intake and full eligibility with the foundation.",
		sourceUrl:
			"https://www.reliancefoundation.org/media/media-release/Reliance_Foundation_Scholarships_2026-27",
		sourceLabel: "Reliance Foundation 2026–27 scholarship announcement",
		sha256: "d9bee3562687d9e5aa6ff53be451ed91bb0c7831685c72251fc689941fad0112",
		portalUrl: "https://scholarships.reliancefoundation.org/",
		steps: [
			{
				title: "Review the undergraduate intake",
				ref: "2026–27 announcement · Undergraduate route",
				detail:
					"Check the first-year and full-time degree requirements, financial criteria and current availability on the foundation’s scholarship portal.",
			},
			{
				title: "Complete the online application when open",
				ref: "2026–27 announcement · Online application",
				detail:
					"Use the official undergraduate application and follow its form and evidence instructions.",
			},
			{
				title: "Check the aptitude assessment instructions",
				ref: "2026–27 announcement · Selection process",
				detail:
					"The undergraduate selection process includes an aptitude assessment. Use the provider’s application instructions for the timing and next actions.",
			},
		],
	},
];

export function verifiedTemplate(id: string) {
	return (
		verifiedTemplates.find((template) => template.id === id) ??
		privateScholarshipTemplates.find((template) => template.id === id) ??
		additionalScholarshipTemplates.find((template) => template.id === id) ??
		expandedScholarshipTemplates.find((template) => template.id === id) ??
		schoolTemplates.find((template) => template.id === id)
	);
}

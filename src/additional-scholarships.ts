import type { VerifiedTemplate } from "./verified-journeys";

export const nspCatalogUrl = "https://scholarships.gov.in/All-Scholarships";
const nspFingerprint =
	"ed1c74d4953c858f4dd352d10325f3d1c2d09e7f2bfc45b7b18eb94b7c69222c";

function technicalAward(
	id: string,
	name: string,
	group: string,
): VerifiedTemplate {
	return {
		id,
		name,
		jurisdiction: "Central",
		authority: "All India Council for Technical Education",
		overview: `Technical degree or diploma scholarship for ${group}. Check the current AICTE listing on NSP for the full conditions.`,
		sourceUrl: nspCatalogUrl,
		sourceLabel: "NSP · AICTE scheme entries and linked specifications",
		sha256: nspFingerprint,
		portalUrl: nspCatalogUrl,
		steps: [
			{
				title: "Open the matching AICTE scheme entry",
				ref: "NSP · AICTE listings",
				detail: `Find ${name} and open the specifications for your level. Confirm the intended applicant group and institution requirements.`,
			},
			{
				title: "Prepare the documents NSP requests",
				ref: "NSP · Scheme specifications",
				detail:
					"Follow the requirements for your selected scheme entry. Keep identity details and supporting documents on the official application portal.",
			},
			{
				title: "Apply on NSP during the student window",
				ref: "NSP · Student application schedule",
				detail:
					"Check the student deadline and use the correct degree or diploma entry in Student Login. Keep the submission reference for follow-up.",
			},
		],
	};
}

export const additionalScholarshipTemplates: readonly VerifiedTemplate[] = [
	technicalAward(
		"verified-pragati-v1",
		"AICTE Pragati Scholarship",
		"girl students",
	),
	technicalAward(
		"verified-saksham-v1",
		"AICTE Saksham Scholarship",
		"students with disabilities",
	),
	{
		id: "verified-ugc-pg-v1",
		name: "UGC National Scholarship for Post Graduate Studies",
		jurisdiction: "Central",
		authority: "University Grants Commission",
		overview:
			"For recognized postgraduate degrees. Confirm the first-year, full-time, institution and age requirements.",
		sourceUrl: "https://www.ugc.gov.in/Scholarships/stu_Scholarship6",
		sourceLabel: "UGC · National Scholarship for Post Graduate Studies",
		sha256: "fa80901cb10ba4af411dc63805af42434d179c1a4786c10d0cd71823c7fd4b0c",
		portalUrl: nspCatalogUrl,
		steps: [
			{
				title: "Check your postgraduate program",
				ref: "UGC · Eligibility",
				detail:
					"Check whether your first-year program is a recognized full-time postgraduate degree at an eligible institution. Integrated courses are considered for the postgraduate component.",
			},
			{
				title: "Find the UGC scheme on NSP",
				ref: "UGC · Portal reference",
				detail:
					"Find the National Scholarship for Post Graduate Studies under UGC. Review the current documentation and student application dates.",
			},
			{
				title: "Complete the NSP application",
				ref: "NSP · UGC listing and dates",
				detail:
					"Use Student Login and follow the prompts for the UGC scheme. Save your application reference after submission.",
			},
		],
	},
	{
		id: "verified-jindal-v1",
		name: "Sitaram Jindal Foundation Scholarship",
		jurisdiction: "Private · India",
		authority: "Sitaram Jindal Foundation",
		overview:
			"Covers multiple study levels. The provider accepts applications throughout the academic year. Check course, year and institution requirements.",
		sourceUrl: "https://app.sitaramjindalfoundation.org/Student/FAQ",
		sourceLabel: "Foundation scholarship FAQ and terms",
		sha256: "92348124627bd3ef5fed44ae5f777d4b4f58855363cd7ed91516160341c2407f",
		portalUrl:
			"https://app.sitaramjindalfoundation.org/Student/ApplyStudentScholarship/0",
		steps: [
			{
				title: "Check the Foundation’s course and year rules",
				ref: "FAQ · Eligibility and final-year applicants",
				detail:
					"Review the limits on eligible courses, institutions and year of study. Check the policy on submitting only once during your course.",
			},
			{
				title: "Gather the supporting documents",
				ref: "Terms · Required Documents",
				detail:
					"Check the foundation’s academic, financial and supporting document list. Ask your institution which documents it needs to certify.",
			},
			{
				title: "Use the online Foundation form",
				ref: "FAQ · How to apply",
				detail:
					"Follow the online application instructions on the foundation’s site. Check for communications asking for clarification or documents.",
			},
		],
	},
	{
		id: "verified-ffe-wsp-v1",
		name: "WSP–Foundation For Excellence Scholarship",
		jurisdiction: "Private · India",
		authority: "Foundation For Excellence and WSP",
		overview:
			"For specified first-year engineering, MBBS and integrated law degrees. Review the government institution, entrance rank and other program conditions.",
		sourceUrl: "https://ffe.org/ffe-wsp-scholarship-program/",
		sourceLabel: "FFE · WSP scholarship program",
		sha256: "9e68e9ee315b50824fc7bbc3c705befabdd567ceea437d7820044b4a14694bea",
		portalUrl: "https://ffe.org/ffe-wsp-scholarship-program/",
		steps: [
			{
				title: "Check the specific WSP–FFE intake",
				ref: "Program page · Eligibility Criteria",
				detail:
					"Match your degree, institution, first-year status and entrance rank against the eligibility details. Ask the provider to confirm application availability.",
			},
			{
				title: "Review academic and financial evidence",
				ref: "Program page · Financial Criteria and Selection Process",
				detail:
					"Use the provider checklist for entrance, academic and financial records. Keep original personal documents on the provider site.",
			},
			{
				title: "Follow the provider’s application and review process",
				ref: "Program page · Selection Process",
				detail:
					"Open the application from the official WSP–FFE program page. Follow the provider’s instructions for supporting documents and verification.",
			},
		],
	},
	{
		id: "verified-reliance-pg-v1",
		name: "Reliance Foundation Postgraduate Scholarship",
		jurisdiction: "Private · India",
		authority: "Reliance Foundation",
		overview:
			"For first-year postgraduate students in selected technical and life science programs. Check the exact program list and current intake.",
		sourceUrl:
			"https://scholarships.reliancefoundation.org/PG_Scholarship.aspx",
		sourceLabel: "Reliance Foundation postgraduate eligibility and application",
		sha256: "f8a96a166eada56ae07580f140198ee05f384a257e49236bf718c66d0e17026e",
		portalUrl:
			"https://scholarships.reliancefoundation.org/PG_Scholarship.aspx",
		steps: [
			{
				title: "Check the supported postgraduate program list",
				ref: "Program page · Eligibility Criteria",
				detail:
					"Compare the exact title of your full-time program with the official list. Check the first-year and academic criteria.",
			},
			{
				title: "Check the intake and complete the application",
				ref: "Program page · Application and Selection Process",
				detail:
					"Confirm that the Foundation is accepting applications. Follow the online instructions for the postgraduate route and its documents.",
			},
			{
				title: "Review the selection instructions",
				ref: "Program page · Selection and Interview Stage",
				detail:
					"Use the Foundation’s current instructions for assessment and any interview invitation.",
			},
		],
	},
];

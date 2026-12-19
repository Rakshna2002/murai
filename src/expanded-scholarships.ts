import type { VerifiedTemplate } from "./verified-journeys";

const nsp = "https://scholarships.gov.in/All-Scholarships";
export const azimScholarshipUrl =
	"https://azimpremjifoundation.org/what-we-do/education/azim-premji-scholarship/applications/";

export const expandedScholarshipTemplates: readonly VerifiedTemplate[] = [
	{
		id: "verified-icar-nts-ug-v1",
		name: "ICAR National Talent Scholarship · Undergraduate",
		jurisdiction: "Central",
		authority: "Indian Council of Agricultural Research",
		overview:
			"For eligible ICAR All India Quota students at agricultural universities outside their home state. Use this guide for scholarship release paperwork after admission.",
		sourceUrl:
			"https://scholarships.gov.in/public/FAQ/FAQsforICAR_NTS-UG_3103.pdf",
		sourceLabel: "ICAR NTS-UG FAQ",
		sourceReviewedOn: "20 December 2026",
		sha256: "d20e7e39dc90cdbfdd856bff4f1d2b29ba91da78f28036d68f97d763698b50c9",
		portalUrl: nsp,
		steps: [
			{
				title: "Check the ICAR admission route",
				ref: "FAQ Q1–2 and Q5",
				detail:
					"Check that your undergraduate admission was through CUET (ICAR-UG) under the ICAR All India Quota at a participating agricultural university outside your domicile state.",
			},
			{
				title: "Confirm any required award letter",
				ref: "FAQ Q7–8",
				detail:
					"The FAQ says eligible admissions do not require a separate ICAR scholarship application. Ask your institution whether an ICAR award letter is needed for release of the scholarship.",
			},
			{
				title: "Check the NSP paperwork window",
				ref: "FAQ Q8 · NSP scheme listing",
				detail:
					"Find ICAR NTS-UG in NSP and check the current window. Follow official instructions for any document upload required to release the award.",
			},
		],
	},
	{
		id: "verified-depwd-postmatric-v1",
		name: "Post-Matric Scholarship for Students with Disabilities",
		jurisdiction: "Central",
		authority: "Department of Empowerment of Persons with Disabilities",
		overview:
			"Supports eligible post-matric students with a benchmark disability. Check the scheme-specific course, documentation and income rules.",
		sourceUrl: "https://depwd.gov.in/en/scholarship-post-matric/",
		sourceLabel: "Department post-matric scholarship guidance",
		sourceReviewedOn: "20 December 2026",
		sha256: "8057d3f0e235b8f7c59a80a8792ad682935cc16c1d4ad378810739679e4a73b7",
		portalUrl: nsp,
		steps: [
			{
				title: "Review the post-matric criteria",
				ref: "Department guidance · Who can apply",
				detail:
					"Check your study level, benchmark disability eligibility, income and the rules about receiving other funding against the official guidance.",
			},
			{
				title: "Prepare the identity and disability documents",
				ref: "Department guidance · Must have",
				detail:
					"Check the official NSP instructions for identity and disability evidence, including the UDID requirement. Keep personal identifiers and documents on the official portal.",
			},
			{
				title: "Submit through the National Scholarship Portal",
				ref: "Department guidance · How to apply",
				detail:
					"Find the post-matric disability scholarship on NSP. Verify the student application dates and follow the official form instructions.",
			},
		],
	},
	{
		id: "verified-azim-premji-v1",
		name: "Azim Premji Scholarship · Fresh application",
		jurisdiction: "Private · Eligible school states and UTs",
		authority: "Azim Premji Foundation",
		overview:
			"For eligible girl students in the first year of a recognized undergraduate degree or diploma. Check where you completed Classes 10 and 12. The provider publishes a separate fresh-application window.",
		sourceUrl: azimScholarshipUrl,
		sourceLabel: "Foundation application instructions and Round 2 notice",
		sourceReviewedOn: "20 December 2026",
		portalUrl: "https://scholarship.azimpremjifoundation.org/",
		steps: [
			{
				title: "Check the eligible school regions and course",
				ref: "Application page · Eligibility",
				detail:
					"Compare where you completed Classes 10 and 12 and your current first-year course with the official eligibility section. Confirm any unclear academic-year requirements with the foundation.",
			},
			{
				title: "Register and prepare your documents",
				ref: "Application page · Round 2 notice and documents",
				detail:
					"The foundation asks students who missed Round 1 to register and prepare uploads. Use the current checklist and keep personal information on the provider portal.",
			},
			{
				title: "Submit in the fresh-application window",
				ref: "Application page · Round 2 notice",
				detail:
					"Check the published Round 2 dates and submit through the foundation during that window. Renewal dates are published separately.",
			},
		],
	},
];

import type { VerifiedTemplate } from "./verified-journeys";

const nsp = "https://scholarships.gov.in/All-Scholarships";
export const azimScholarshipUrl =
	"https://azimpremjifoundation.org/what-we-do/education/azim-premji-scholarship/applications/";
const pankhApplications =
	"https://www.buddy4study.com/page/the-tata-capital-pankh-scholarship-programme";

export const expandedScholarshipTemplates: readonly VerifiedTemplate[] = [
	{
		id: "verified-ishan-uday-v1",
		name: "Ishan Uday Special Scholarship · Undergraduate",
		jurisdiction: "Central · Northeast domicile",
		authority: "University Grants Commission",
		overview:
			"Merit-based support for eligible students with Northeast domicile pursuing their first undergraduate degree in regular mode. For integrated degrees, funding applies to the undergraduate component.",
		sourceUrl: "https://scholarships.gov.in/public/FAQ/FAQ_Ishanuday.pdf?v=1",
		sourceLabel: "UGC Ishan Uday FAQ",
		sourceReviewedOn: "25 December 2026",
		sha256: "49dae9d2a2ac07288b7e3191d68b7990e12ad1f36411c3db7fa73acb45b80802",
		portalUrl: nsp,
		steps: [
			{
				title: "Check domicile and first-degree requirements",
				ref: "UGC FAQ Q1–3, Q6–8 and Q14",
				detail:
					"Confirm your Northeast domicile certificate, the parental income limit, and regular enrolment in your first undergraduate degree. Check that your institution has an AISHE code and review the restriction on combining scholarships.",
			},
			{
				title: "Check the student application window on NSP",
				ref: "UGC FAQ Q10, Q15 and Q18 · NSP scheme listing",
				detail:
					"Open the Ishan Uday listing under UGC and use the student deadline for your application. Check the current portal instructions and review the form before submitting.",
			},
			{
				title: "Track verification and merit selection",
				ref: "UGC FAQ Q9 and Q11",
				detail:
					"After submission, track institute and state verification on NSP. UGC uses state-wise merit and allocates places across two groups of disciplines. Check the published outcome before relying on the award.",
			},
		],
	},
	{
		id: "verified-rj-sc-college-v1",
		name: "Rajasthan · SC post-matric scholarship for higher study",
		jurisdiction: "Rajasthan",
		authority: "Rajasthan Social Justice and Empowerment Department",
		overview:
			"For Rajasthan-domiciled students with an SC certificate recognized for the scheme. Check the recognized institution, course group and income rules.",
		sourceUrl:
			"https://sje.rajasthan.gov.in/siteadmin/Uploads/202608031618291309.pdf",
		sourceLabel: "Rajasthan SJE 2026–27 opening order 23066445",
		sourceReviewedOn: "23 December 2026",
		sha256: "fabde7a56554e82bf61d554bbea0d25320584c86fdf6c2c0f271a0157b2a1980",
		portalUrl: "https://sjmsnew.rajasthan.gov.in/scholarship/",
		steps: [
			{
				title: "Confirm your course and Rajasthan eligibility",
				ref: "Opening order 23066445 · applicant and institution scope",
				detail:
					"Confirm your Rajasthan domicile, accepted SC certificate, current income limit and whether the institution and post-matric course qualify. Use the separate school guidance for Classes XI and XII.",
			},
			{
				title: "Prepare documents on the official portal",
				ref: "Opening order 23066445 · paperless application",
				detail:
					"Open the official scholarship portal or Scholarship SJE in Rajasthan SSO. Confirm your institution and course are listed and prepare the evidence shown for your application.",
			},
			{
				title: "Submit during the student application window",
				ref: "Extension order 25169870 · student deadline",
				detail:
					"The 2026–27 extension lists 31 December 2026 for student applications. Check the live portal for later orders and keep your submission reference.",
			},
		],
	},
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
	{
		id: "verified-nec-merit-v1",
		name: "North Eastern Council Merit Scholarship",
		jurisdiction: "Central · Northeast residents",
		authority:
			"North Eastern Council, Ministry of Development of North Eastern Region",
		overview:
			"For permanent residents of a North Eastern state studying at a recognized institution in India. Check fresh and renewal dates for your route on NSP.",
		sourceUrl:
			"https://scholarships.gov.in/public/schemeGuidelines/NEC_1234_G.pdf",
		sourceLabel: "NEC Merit Scholarship rules",
		sourceReviewedOn: "20 December 2026",
		sha256: "e775f6a088f83a09e81d629290b1a2bbc4f2f91c382c38f8cb473d987736e662",
		portalUrl: nsp,
		steps: [
			{
				title: "Check the Northeast residence and course rules",
				ref: "NEC rules §§2–3",
				detail:
					"Check permanent residence, recognized courses and study levels, qualifying marks, income and other funding rules. For a fresh application, check the course commencement rule.",
			},
			{
				title: "Prepare residence and course evidence",
				ref: "NEC rules §4.3",
				detail:
					"Check the required permanent residence certificate or Sikkim Certificate of Identification, income and academic records, and any research documentation for your level.",
			},
			{
				title: "Confirm the correct window on NSP",
				ref: "NEC rules §§4 and 6 · NSP scheme listing",
				detail:
					"Check the NSP listing for your own route before applying or renewing. At review the public 2026–27 dates applied to renewals. Follow the live portal instructions for submission and verification.",
			},
		],
	},
	{
		id: "verified-mahadbt-dte-ebc-v1",
		name: "Maharashtra Rajarshi Shahu Maharaj Fee Scholarship · DTE",
		jurisdiction: "Maharashtra",
		authority: "Maharashtra Directorate of Technical Education",
		overview:
			"Fee support for eligible Maharashtra-domiciled students admitted through CAP to covered technical and professional courses. For 2026–27 the state directs applicants to MahaDBT 2.0.",
		sourceUrl:
			"https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51A7F4D327BDEB7125DE0BA4AE1C51180C272281017EBEF6F7C",
		sourceLabel: "MahaDBT technical-education scheme and portal notice",
		sourceReviewedOn: "20 December 2026",
		sha256: "17ee45bf432ec160e0d2e8b791851ffe8000a3f60c5be94f55ac2739ddac9af5",
		portalUrl: "https://mahadbt2.maharashtra.gov.in/",
		steps: [
			{
				title: "Check CAP admission and Maharashtra domicile",
				ref: "MahaDBT · Eligibility",
				detail:
					"Check Maharashtra domicile and admission through the Centralized Admission Process. Compare the exact course, institution, income and other-scholarship rules with the DTE scheme.",
			},
			{
				title: "Prepare the DTE scheme documents",
				ref: "MahaDBT · Documents Required",
				detail:
					"Use the checklist for fresh or renewal applications. Fresh applicants should prepare the listed CAP record, domicile and income certificates, marksheets and undertaking.",
			},
			{
				title: "Check the 2026–27 MahaDBT portal",
				ref: "MahaDBT · Portal notice",
				detail:
					"Use MahaDBT 2.0 for the 2026–27 cycle. Confirm the DTE scheme is accepting your route and follow its current application instructions.",
			},
		],
	},
	{
		id: "verified-tata-pankh-v1",
		name: "Tata Capital Pankh Scholarship · Higher education",
		jurisdiction: "Private · India",
		authority: "Tata Capital Limited",
		overview:
			"Merit and income-based support for students in general undergraduate degrees, polytechnic, diploma or ITI study at recognized institutions. Check the applicable route before applying.",
		sourceUrl: pankhApplications,
		sourceLabel: "Tata Capital Pankh application partner and eligibility",
		sourceReviewedOn: "20 December 2026",
		sha256: "f93d902bfb4441a3e137b87a8f96ccafc7778091822944abb43a98c11fb4be8b",
		portalUrl: pankhApplications,
		steps: [
			{
				title: "Check the Pankh higher-education criteria",
				ref: "Partner listing · Higher education eligibility",
				detail:
					"Check the applicable course and institution, nationality, previous marks and parental income. Read the exclusions listed for the higher-education route.",
			},
			{
				title: "Prepare the documents on the partner checklist",
				ref: "Partner listing · Documents",
				detail:
					"Follow the checklist for identity, prior marks, current admission and income evidence. Enter and upload private information only on the provider’s application portal.",
			},
			{
				title: "Confirm the deadline and submit with the partner",
				ref: "Partner listing · Deadline and How can you apply",
				detail:
					"Find the general graduation, polytechnic, diploma and ITI listing. Check whether it is accepting submissions, then review and submit through the partner portal.",
			},
		],
	},
];

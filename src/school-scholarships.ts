import type { VerifiedTemplate } from "./verified-journeys";

export const schoolSources = {
	ecss: "https://www.parivartanecss.com/",
	depwd: "https://depwd.gov.in/en/scholarship-post-matric/",
	nmms: "https://scholarships.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf",
	tamilNadu: "https://www.bcw.tn.gov.in/sub_page/8",
	kerala: "https://egrantz.kerala.gov.in/Registration/get_allfaqs",
	rajasthan:
		"https://sje.rajasthan.gov.in/Scholarship_Portal.aspx/Default.aspx?PageID=2204",
	rajasthanRules:
		"https://cms.tn.gov.in/cms_migrated/document/docfiles/postmatric_SC_guidelines.pdf",
	uttarPradesh: "https://hamirpur.nic.in/backward-welfare-department-2/",
	uttarPradeshPortal: "https://scholarship.up.gov.in/",
	telanganaPrematric:
		"https://telanganaepass.cgg.gov.in/downloads/GO_1_Communicated_Prematric_SC_Welfare.pdf",
	telanganaPortal: "https://telanganaepass.cgg.gov.in/",
	nios: "https://rcallahabad.nios.ac.in/faqs.html",
	niosAdmission: "https://sdmis.nios.ac.in/",
	ugc: "https://www.ugc.gov.in/pdfnews/0493222_Final-SOP_for_operationalization_of_NCrF_in_HEI.pdf#page=12",
} as const;

export const stateNames = [
	"Andaman and Nicobar Islands",
	"Andhra Pradesh",
	"Arunachal Pradesh",
	"Assam",
	"Bihar",
	"Chandigarh",
	"Chhattisgarh",
	"Dadra and Nagar Haveli and Daman and Diu",
	"Delhi",
	"Goa",
	"Gujarat",
	"Haryana",
	"Himachal Pradesh",
	"Jammu and Kashmir",
	"Jharkhand",
	"Karnataka",
	"Kerala",
	"Ladakh",
	"Lakshadweep",
	"Madhya Pradesh",
	"Maharashtra",
	"Manipur",
	"Meghalaya",
	"Mizoram",
	"Nagaland",
	"Odisha",
	"Puducherry",
	"Punjab",
	"Rajasthan",
	"Sikkim",
	"Tamil Nadu",
	"Telangana",
	"Tripura",
	"Uttar Pradesh",
	"Uttarakhand",
	"West Bengal",
] as const;

export const regionalPortals: Partial<Record<string, string>> = {
	Kerala: "https://egrantz.kerala.gov.in/",
	"Tamil Nadu": schoolSources.tamilNadu,
	Telangana: schoolSources.telanganaPortal,
	Rajasthan: schoolSources.rajasthan,
	"Uttar Pradesh": schoolSources.uttarPradeshPortal,
	Maharashtra: "https://mahadbt.maharashtra.gov.in/",
	Nagaland: "https://scholarship.nagaland.gov.in/",
	Odisha: "https://scholarship.odisha.gov.in/",
};

type SchoolRoute = {
	id: string;
	name: string;
	authority: string;
	sourceUrl: string;
	portalUrl: string;
	sourceLabel: string;
	first: number;
	last: number;
	state?: string;
	funding?: "Private";
	sha256?: string;
	requirement: string;
	action: string;
};

export const schoolRoutes: readonly SchoolRoute[] = [
	{
		id: "verified-ecss-school-v1",
		name: "HDFC Bank Parivartan ECSS · School",
		authority: "HDFC Bank",
		sourceUrl: schoolSources.ecss,
		portalUrl: schoolSources.ecss,
		sourceLabel: "2026–27 provider page · School eligibility and selection",
		first: 1,
		last: 12,
		funding: "Private",
		requirement:
			"Check enrolment, qualifying marks and the income limit. A recent family or personal crisis is a selection preference.",
		action:
			"Open the school component and confirm its dates and required evidence before applying.",
	},
	{
		id: "verified-nmmss-selection-v1",
		name: "NMMSS · State selection test",
		authority: "Department of School Education and Literacy",
		sourceUrl: schoolSources.nmms,
		portalUrl: "https://scholarships.gov.in/All-Scholarships",
		sourceLabel:
			"Revised 2022 NMMSS guidelines · Eligibility and state selection",
		first: 8,
		last: 9,
		requirement:
			"Class VIII students at eligible state government, aided or local-body schools take the state selection test. Fresh awards are for selected Class IX students. Confirm that your state has announced a current cycle.",
		action:
			"Ask your school for the current state or union territory selection notice. Selected students should check the separate NSP application step.",
	},
	{
		id: "verified-tn-bc-school-v1",
		name: "Tamil Nadu · BC, MBC and DNC school fee assistance",
		authority: "Tamil Nadu Department of Backward Classes Welfare",
		sourceUrl: schoolSources.tamilNadu,
		portalUrl: schoolSources.tamilNadu,
		sourceLabel: "Tamil Nadu welfare department · School scholarships",
		first: 11,
		last: 12,
		state: "Tamil Nadu",
		requirement:
			"Check the fee assistance rules for your community, school management and medium of instruction. The department lists separate provisions for tuition and examination fees.",
		action:
			"Ask your school which fee concession applies and whether it handles the paperwork for your class and medium.",
	},
	{
		id: "verified-rj-sc-school-v1",
		name: "Rajasthan · SC post-matric scholarship",
		authority: "Rajasthan Social Justice and Empowerment Department",
		sourceUrl: schoolSources.rajasthanRules,
		portalUrl: schoolSources.rajasthan,
		sourceLabel:
			"Published post-matric SC guidelines · Group IV and eligibility",
		first: 11,
		last: 12,
		state: "Rajasthan",
		requirement:
			"Check Rajasthan domicile, recognition of the SC certificate under Rajasthan rules, a recognized post-matric course and the published income limit.",
		action:
			"Open the Rajasthan scholarship notices and check the student schedule for this component before applying.",
	},
	{
		id: "verified-up-obc-school-v1",
		name: "Uttar Pradesh · OBC pre-matric scholarship",
		authority: "Uttar Pradesh Backward Classes Welfare Department",
		sourceUrl: schoolSources.uttarPradesh,
		portalUrl: schoolSources.uttarPradeshPortal,
		sourceLabel: "District Hamirpur · OBC pre-matric guidance",
		first: 9,
		last: 10,
		state: "Uttar Pradesh",
		requirement:
			"Check the UP OBC route for Classes IX and X. Ask your school to verify the current cycle’s residence, category and income requirements.",
		action:
			"Check the state portal’s current pre-matric timetable and your school’s verification steps.",
	},
	{
		id: "verified-ts-sc-school-v1",
		name: "Telangana · SC pre-matric scholarship",
		authority: "Telangana Scheduled Castes Development Department",
		sourceUrl: schoolSources.telanganaPrematric,
		portalUrl: schoolSources.telanganaPortal,
		sourceLabel: "Telangana pre-matric order · Component 1",
		sha256: "2bddc0bf53deb4d57438cfd9d8a03dbf0731866c291b79548803749925502071",
		first: 9,
		last: 10,
		state: "Telangana",
		requirement:
			"For full-time Class IX or X students who meet the SC certificate and income rules. Check the restrictions on duplicate funding and repeat years.",
		action:
			"Open Pre-Matric Scholarship Services from the ePASS home page. Ask your school to confirm your route and its verification deadline.",
	},
	{
		id: "verified-ts-occupation-school-v1",
		name: "Telangana · Pre-matric scholarship for eligible worker families",
		authority: "Telangana Scheduled Castes Development Department",
		sourceUrl: schoolSources.telanganaPrematric,
		portalUrl: schoolSources.telanganaPortal,
		sourceLabel: "Telangana pre-matric order · Component 2",
		sha256: "2bddc0bf53deb4d57438cfd9d8a03dbf0731866c291b79548803749925502071",
		first: 1,
		last: 10,
		state: "Telangana",
		requirement:
			"For full-time Class I–X students whose parent or guardian works in an occupation listed in the order, such as waste picking. The component has no family income ceiling.",
		action:
			"Open Pre-Matric Scholarship Services from ePASS and ask your school who issues the occupation certificate. Keep supporting documents with the school or provider.",
	},
];

export const schoolTemplates: readonly VerifiedTemplate[] = schoolRoutes.map(
	(route) => ({
		id: route.id,
		name: route.name,
		jurisdiction: route.state ?? (route.funding ? "India" : "Central"),
		authority: route.authority,
		overview: route.requirement,
		sourceUrl: route.sourceUrl,
		sourceLabel: route.sourceLabel,
		sha256: route.sha256,
		sourceReviewedOn: "23 December 2026",
		portalUrl: route.portalUrl,
		steps: [
			{
				title: "Check the requirements for your class",
				ref: route.sourceLabel,
				detail: route.requirement,
			},
			{
				title: "Confirm the official next action",
				ref: route.sourceLabel,
				detail: route.action,
			},
		],
	}),
);

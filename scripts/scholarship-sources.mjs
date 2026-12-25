export const sources = {
	nmmss: {
		kind: "pdf",
		url: "https://scholarships.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf",
		timeoutMs: 30_000,
		fallback: {
			kind: "pdf",
			url: "https://uat.nsp.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf",
			scope:
				"NSP alternate for the public NMMSS guideline PDF. It does not establish current dates.",
			timeoutMs: 20_000,
		},
	},
	tamilNaduSchool: {
		kind: "html",
		url: "https://www.bcw.tn.gov.in/sub_page/8",
		fallback: {
			kind: "html",
			url: "https://ariyalur.nic.in/departments/bc-mbc-dnc-and-minorities-welfare/",
			scope: "Official district guidance for the same school fee rules",
			expectedText: "11th and 12th standards in English medium",
		},
	},
	rajasthanNotices: {
		kind: "html",
		url: "https://sje.rajasthan.gov.in/Scholarship_Portal.aspx/Default.aspx?PageID=2204",
		includeFormContent: true,
		fallback: {
			kind: "html",
			url: "https://scholarship.rajasthan.gov.in/",
			scope:
				"Official scheme directory only. Check the SJE notice index manually for orders and dates.",
			limited: true,
			expectedText: "SCHEME OF POST METRIC SCHOLARSHIP FOR THE SCHEDULE CASTE",
			includeFormContent: true,
			timeoutMs: 25_000,
			retryTransient: true,
		},
	},
	rajasthanStudentExtension2026: {
		kind: "pdf",
		url: "https://sje.rajasthan.gov.in/siteadmin/Uploads/202610281148279158.pdf",
	},
	rajasthanRules: {
		kind: "pdf",
		url: "https://cms.tn.gov.in/cms_migrated/document/docfiles/postmatric_SC_guidelines.pdf",
		fallback: {
			kind: "pdf",
			url: "https://cdnbbsr.s3waas.gov.in/s3229754d7799160502a143a72f6789927/uploads/2023/02/2023020192.pdf",
			scope: "Government-hosted copy of the national SC post-matric guidelines",
		},
	},
	uttarPradeshObc: {
		kind: "html",
		url: "https://hamirpur.nic.in/backward-welfare-department-2/",
	},
	telanganaPrematric: {
		kind: "pdf",
		url: "https://telanganaepass.cgg.gov.in/downloads/GO_1_Communicated_Prematric_SC_Welfare.pdf",
	},
	nios: {
		kind: "html",
		url: "https://rcallahabad.nios.ac.in/faqs.html",
	},
	niosAdmission: {
		kind: "html",
		url: "https://sdmis.nios.ac.in/",
	},
	nec: {
		kind: "pdf",
		url: "https://scholarships.gov.in/public/schemeGuidelines/NEC_1234_G.pdf",
	},
	ishanUday: {
		kind: "pdf",
		url: "https://scholarships.gov.in/public/FAQ/FAQ_Ishanuday.pdf?v=1",
	},
	mahadbt: {
		kind: "html",
		url: "https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51A7F4D327BDEB7125DE0BA4AE1C51180C272281017EBEF6F7C",
	},
	pankh: {
		kind: "html",
		url: "https://www.tatacapital.com/sustainability/education.html",
	},
	icar: {
		kind: "pdf",
		url: "https://scholarships.gov.in/public/FAQ/FAQsforICAR_NTS-UG_3103.pdf",
	},
	depwd: {
		kind: "html",
		url: "https://depwd.gov.in/en/scholarship-post-matric/",
	},
	azim: {
		kind: "html",
		url: "https://azimpremjifoundation.org/what-we-do/education/azim-premji-scholarship/applications/",
	},
	nsp: { kind: "html", url: "https://scholarships.gov.in/All-Scholarships" },
	csss: {
		kind: "pdf",
		url: "https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf",
	},
	swanath: {
		kind: "pdf",
		url: "https://dte.nagaland.gov.in/wp-content/uploads/2026/10/Swanath-Scheme.pdf",
	},
	nagaland: {
		kind: "html",
		url: "https://scholarship.nagaland.gov.in/how-to-apply",
	},
	odisha: {
		kind: "html",
		url: "https://scholarship.odisha.gov.in/website/how-to-apply",
	},
	kerala: {
		kind: "html",
		url: "https://egrantz.kerala.gov.in/Registration/get_allfaqs",
	},
	ugc: {
		kind: "html",
		url: "https://www.ugc.gov.in/Scholarships/stu_Scholarship6",
	},
	hdfc: { kind: "html", url: "https://www.parivartanecss.com/" },
	jindal: {
		kind: "html",
		url: "https://app.sitaramjindalfoundation.org/Student/FAQ",
	},
	ffe: { kind: "html", url: "https://ffe.org/ffe-wsp-scholarship-program/" },
	reliance: {
		kind: "html",
		url: "https://www.reliancefoundation.org/media/media-release/Reliance_Foundation_Scholarships_2026-27",
	},
	reliancepg: {
		kind: "html",
		url: "https://scholarships.reliancefoundation.org/PG_Scholarship.aspx",
	},
};

export const schoolSourceIds = [
	"nmmss",
	"tamilNaduSchool",
	"rajasthanNotices",
	"rajasthanRules",
	"uttarPradeshObc",
	"nios",
	"niosAdmission",
];

const technicalTitles = (name) =>
	["degree", "diploma"].map((level) => `aicte ${name} technical ${level}`);

export const nspTitles = {
	"verified-ishan-uday-v1": ["ishan uday special scholarship scheme for ner"],
	"verified-icar-nts-ug-v1": ["icar national talent scholarship nts ug"],
	"verified-depwd-postmatric-v1": [
		"post matric scholarship for students with disabilities",
	],
	"verified-csss-v1": [
		"pm usp central sector scheme of scholarship for college and university students csss",
	],
	"verified-swanath-v1": technicalTitles("swanath scholarship scheme"),
	"verified-pragati-v1": technicalTitles(
		"pragati scholarship scheme for girl students",
	),
	"verified-saksham-v1": technicalTitles(
		"saksham scholarship scheme for specially abled student",
	),
	"verified-ugc-pg-v1": ["national scholarship for post graduate studies"],
};

export const reviewNames = {
	"verified-ishan-uday-v1": "Ishan Uday Special Scholarship · Undergraduate",
	"verified-icar-nts-ug-v1": "ICAR National Talent Scholarship · Undergraduate",
	"verified-depwd-postmatric-v1":
		"Post-Matric Scholarship for Students with Disabilities",
	"verified-csss-v1": "PM-USP CSSS",
	"verified-swanath-v1": "AICTE Swanath",
	"verified-pragati-v1": "AICTE Pragati",
	"verified-saksham-v1": "AICTE Saksham",
	"verified-ugc-pg-v1": "UGC National Scholarship for Post Graduate Studies",
	"verified-jindal-v1": "Sitaram Jindal Foundation Scholarship",
};

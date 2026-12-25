import { schoolRoutes } from "./school-scholarships";

export type StudyLevel =
	"any" | "diploma" | "undergraduate" | "postgraduate" | "doctoral";
export type Funding = "Government" | "Private";

const subjects = [
	{
		name: "Agriculture",
		aliases: [
			"agriculture",
			"agricultural science",
			"agricultural engineering",
			"horticulture",
			"forestry",
			"agronomy",
		],
	},
	{ name: "Nursing", aliases: ["nursing", "nurse", "gnm", "anm"] },
	{
		name: "Computer science",
		aliases: [
			"computer science",
			"software engineering",
			"software developer",
			"computer applications",
			"bca",
			"mca",
			"information technology",
			"data science",
			"coding",
			"artificial intelligence",
			"machine learning",
		],
	},
	{
		name: "Life sciences",
		aliases: [
			"life science",
			"life sciences",
			"biotechnology",
			"biotech",
			"microbiology",
			"biochemistry",
			"botany",
			"zoology",
		],
	},
	{
		name: "Engineering",
		aliases: [
			"engineering",
			"engineer",
			"btech",
			"b tech",
			"mtech",
			"m tech",
			"b e",
			"m e",
			"beng",
			"meng",
			"polytechnic",
		],
	},
	{
		name: "Medicine",
		aliases: [
			"medicine",
			"doctor",
			"mbbs",
			"dentistry",
			"bds",
			"pharmacy",
			"dpharm",
			"d pharm",
			"bpharm",
			"b pharm",
			"mpharm",
			"m pharm",
			"physiotherapy",
			"healthcare",
		],
	},
	{ name: "Law", aliases: ["law", "lawyer", "llb", "llm", "ballb"] },
	{ name: "Architecture", aliases: ["architecture", "architect", "b arch"] },
	{
		name: "Business and commerce",
		aliases: [
			"business",
			"commerce",
			"accounting",
			"management",
			"bcom",
			"b com",
			"mba",
			"bba",
			"mcom",
		],
	},
	{
		name: "Science",
		aliases: [
			"science",
			"physics",
			"chemistry",
			"biology",
			"mathematics",
			"bsc",
			"b sc",
			"msc",
			"m sc",
		],
	},
	{
		name: "Arts and education",
		aliases: [
			"arts",
			"humanities",
			"history",
			"literature",
			"psychology",
			"sociology",
			"design",
			"education",
			"teacher",
			"teaching",
			"b ed",
			"bed",
		],
	},
] as const;
type Subject = (typeof subjects)[number]["name"];

export type Opportunity = {
	templateId: string;
	funding: Funding;
	disabilityFunding?: true;
	levels: readonly Exclude<StudyLevel, "any">[];
	subjects?: readonly Subject[];
	diplomaSubjects?: readonly Subject[];
	courseQueries?: readonly string[];
	prioritySubject?: Subject;
	courseFit: string;
	requirements: string;
	availabilityContext?: string;
	windowPurpose?: "award-paperwork";
};
const schoolOpportunities: readonly Opportunity[] = schoolRoutes.map(
	(route) => ({
		templateId: route.id,
		funding: route.funding ?? "Government",
		levels: [],
		courseFit: `Published school route for Classes ${route.first}–${route.last}.`,
		requirements: route.requirement,
	}),
);
const keralaRoute: Opportunity = {
	templateId: "verified-kerala-v1",
	funding: "Government",
	levels: ["diploma", "undergraduate", "postgraduate", "doctoral"],
	courseFit:
		"Kerala’s e-grantz post-matric portal covers multiple components from Class XI onward.",
	requirements:
		"Open the applicable category and course component for its current institution, certificate and income rules.",
};
const rajasthanCollegeRoute: Opportunity = {
	templateId: "verified-rj-sc-college-v1",
	funding: "Government",
	levels: ["diploma", "undergraduate", "postgraduate"],
	courseFit:
		"Rajasthan’s post-matric portal lists eligible higher-study courses and institutions.",
	requirements:
		"Check your Rajasthan domicile, accepted Scheduled Caste certificate, course group, institution and income limit.",
};
const ishanUdayRoute: Opportunity = {
	templateId: "verified-ishan-uday-v1",
	funding: "Government",
	levels: ["undergraduate"],
	courseFit:
		"UGC covers eligible first undergraduate degrees in regular mode across arts, law, management, science and professional disciplines.",
	requirements:
		"Check your Northeast domicile certificate, parental income, first-degree and institution rules. Selection uses state-wise merit.",
};
const regionalCollegeRoutes: Partial<Record<string, Opportunity>> = {
	"Arunachal Pradesh": ishanUdayRoute,
	Assam: ishanUdayRoute,
	Kerala: keralaRoute,
	Manipur: ishanUdayRoute,
	Meghalaya: ishanUdayRoute,
	Mizoram: ishanUdayRoute,
	Nagaland: ishanUdayRoute,
	Rajasthan: rajasthanCollegeRoute,
	Sikkim: ishanUdayRoute,
	Tripura: ishanUdayRoute,
};
const opportunities: readonly Opportunity[] = [
	{
		templateId: "verified-csss-v1",
		funding: "Government",
		levels: ["undergraduate"],
		courseFit:
			"The fresh route covers eligible regular degree study at recognized institutions.",
		requirements:
			"Check the Class 12 merit and income criteria, course and institution rules, and restrictions on other scholarships.",
	},
	{
		templateId: "verified-swanath-v1",
		funding: "Government",
		levels: ["diploma", "undergraduate"],
		subjects: ["Engineering", "Computer science"],
		courseFit:
			"Swanath lists technical diploma and degree routes through AICTE-approved institutions and courses.",
		requirements:
			"Check the specified applicant categories, income criteria and restrictions on other funding.",
	},
	{
		templateId: "verified-hdfc-ecss-v1",
		funding: "Private",
		levels: ["diploma", "undergraduate", "postgraduate"],
		prioritySubject: "Nursing",
		courseFit: "ECSS lists diploma and general or professional degree routes.",
		requirements:
			"Check the marks, income, institution and course requirements for your level. Diploma applicants should check the Class 12 condition.",
	},
	{
		templateId: "verified-reliance-ug-v1",
		funding: "Private",
		levels: ["undergraduate"],
		courseFit:
			"The undergraduate program accepts applications across subject streams.",
		requirements:
			"Check whether you meet the first-year, full-time degree, income and other provider criteria.",
	},
	{
		templateId: "verified-pragati-v1",
		funding: "Government",
		levels: ["diploma", "undergraduate"],
		subjects: ["Engineering", "Computer science"],
		courseFit:
			"AICTE lists separate Pragati routes for technical degrees and diplomas.",
		requirements:
			"Check the requirements for girl students, your institution and the applicable entry route.",
	},
	{
		templateId: "verified-saksham-v1",
		funding: "Government",
		disabilityFunding: true,
		levels: ["diploma", "undergraduate"],
		subjects: ["Engineering", "Computer science"],
		courseFit:
			"AICTE lists separate Saksham routes for technical degrees and diplomas.",
		requirements:
			"Check disability documentation and the approved course, institution and other criteria.",
	},
	{
		templateId: "verified-ugc-pg-v1",
		funding: "Government",
		levels: ["postgraduate"],
		courseFit:
			"UGC covers recognized postgraduate degrees in eligible institutions.",
		requirements:
			"Check first-year, full-time study, the eligible degree specification and age criteria.",
	},
	{
		templateId: "verified-jindal-v1",
		funding: "Private",
		levels: ["diploma", "undergraduate", "postgraduate"],
		subjects: [
			"Engineering",
			"Computer science",
			"Medicine",
			"Business and commerce",
			"Science",
			"Life sciences",
			"Arts and education",
		],
		courseFit:
			"The Foundation lists general, medical and engineering courses across several study levels.",
		requirements:
			"Check the course, institution, year of study, marks and income rules. The FAQ excludes final-year applicants.",
	},
	{
		templateId: "verified-ffe-wsp-v1",
		funding: "Private",
		levels: ["undergraduate"],
		subjects: ["Engineering", "Computer science", "Medicine", "Law"],
		courseQueries: [
			"engineering",
			"btech",
			"b tech",
			"mbbs",
			"ballb",
			"ba llb",
			"integrated law",
		],
		courseFit:
			"WSP–FFE covers specified first-year engineering, MBBS and integrated law degrees.",
		requirements:
			"Check the institution, entrance rank, course and income conditions on the program page.",
	},
	{
		templateId: "verified-reliance-pg-v1",
		funding: "Private",
		levels: ["postgraduate"],
		subjects: ["Computer science", "Engineering", "Science", "Life sciences"],
		courseQueries: [
			"computer science",
			"artificial intelligence",
			"machine learning",
			"mathematics",
			"electrical",
			"electronics",
			"mechanical",
			"chemical",
			"renewable energy",
			"material science",
			"life science",
			"life sciences",
			"biotechnology",
			"biotech",
			"microbiology",
			"biochemistry",
		],
		courseFit:
			"Reliance lists selected postgraduate fields in technology, engineering and life sciences.",
		requirements:
			"Check the exact degree list and the first-year, full-time and academic conditions.",
	},
	{
		templateId: "verified-icar-nts-ug-v1",
		funding: "Government",
		levels: ["undergraduate"],
		subjects: ["Agriculture"],
		courseFit:
			"This scholarship covers eligible agriculture and allied undergraduate programs.",
		requirements:
			"Check admission through CUET (ICAR-UG), the ICAR All India Quota and the out-of-domicile university requirement.",
		windowPurpose: "award-paperwork",
		availabilityContext:
			"This window is for NSP paperwork to release the award after an eligible admission.",
	},
	{
		templateId: "verified-depwd-postmatric-v1",
		funding: "Government",
		disabilityFunding: true,
		levels: ["diploma", "undergraduate", "postgraduate"],
		courseFit:
			"The post-matric scheme covers eligible diploma, undergraduate and postgraduate study.",
		requirements:
			"Check the benchmark disability, UDID, income and other funding requirements with the provider.",
	},
	{
		templateId: "verified-azim-premji-v1",
		funding: "Private",
		levels: ["diploma", "undergraduate"],
		courseFit:
			"The fresh route supports recognized first undergraduate degrees and diplomas.",
		requirements:
			"Check the rules for girl students, first-year full-time study and government-school attendance for Classes 10 and 12 in a listed state or union territory.",
		availabilityContext:
			"This is the Round 2 fresh-submission window. Registration and document preparation may be available earlier.",
	},
	{
		templateId: "verified-nec-merit-v1",
		funding: "Government",
		levels: ["diploma", "undergraduate", "postgraduate", "doctoral"],
		courseFit:
			"NEC lists recognized diploma, degree, postgraduate and research programs in India.",
		requirements:
			"Permanent residence in a North Eastern state is required. Check the course, marks, income and other funding rules.",
		availabilityContext:
			"The reviewed NSP listing shows renewal dates. Confirm a fresh application window with NEC or NSP.",
	},
	{
		templateId: "verified-mahadbt-dte-ebc-v1",
		funding: "Government",
		levels: ["diploma", "undergraduate", "postgraduate"],
		subjects: ["Engineering", "Computer science"],
		courseFit:
			"The DTE scheme covers eligible technical diploma, degree and postgraduate courses.",
		requirements:
			"Check Maharashtra domicile, CAP admission, income and whether your course and institution are listed by DTE.",
		availabilityContext:
			"Check the 2026–27 cycle on MahaDBT 2.0 for your route’s current window.",
	},
	{
		templateId: "verified-tata-pankh-v1",
		funding: "Private",
		levels: ["diploma", "undergraduate"],
		subjects: [
			"Arts and education",
			"Business and commerce",
			"Life sciences",
			"Science",
		],
		diplomaSubjects: ["Engineering", "Computer science"],
		courseFit:
			"The provider lists general graduation, polytechnic, diploma and ITI study.",
		requirements:
			"Confirm your specific course, recognized institution, previous marks, nationality and the parental income limit with the application partner.",
	},
];

export function scholarshipOpportunity(id: string) {
	return (
		opportunities.find((entry) => entry.templateId === id) ??
		schoolOpportunities.find((entry) => entry.templateId === id) ??
		Object.values(regionalCollegeRoutes).find(
			(entry) => entry?.templateId === id,
		)
	);
}

export function findSchoolScholarships(schoolClass: number, state: string) {
	const relevant = schoolRoutes.filter(
		(route) =>
			schoolClass >= route.first &&
			schoolClass <= route.last &&
			(!route.state || route.state === state),
	);
	const existing =
		schoolClass >= 11
			? [
					"verified-depwd-postmatric-v1",
					...(state === "Kerala" ? ["verified-kerala-v1"] : []),
				]
			: [];
	return [...relevant.map((route) => route.id), ...existing].flatMap((id) => {
		const entry = scholarshipOpportunity(id);
		return entry ? [entry] : [];
	});
}

function normalize(text: string) {
	return text
		.toLowerCase()
		.normalize("NFKC")
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
		.replace(/\b(?:ll b|l l b)\b/g, "llb")
		.replace(/\b(?:ll m|l l m)\b/g, "llm")
		.replace(/\bb a llb\b/g, "ba llb");
}

export function findScholarships(
	goal: string,
	preferred: StudyLevel = "any",
	state = "",
) {
	const query = normalize(goal);
	const has = (alias: string) => ` ${query} `.includes(` ${alias} `);
	let subject: Subject | undefined;
	let longest = 0;
	for (const candidate of subjects) {
		for (const alias of candidate.aliases) {
			if (alias.length > longest && has(alias)) {
				subject = candidate.name;
				longest = alias.length;
			}
		}
	}
	const level: StudyLevel =
		preferred !== "any"
			? preferred
			: /\b(phd|ph d|doctorate|doctoral)\b/.test(query)
				? "doctoral"
				: /\b(postgraduate|post graduate|masters|master|mba|mca|m sc|msc|mtech|m tech|m e|meng|m ?pharm|llm|mcom)\b/.test(
							query,
						) && !/\bintegrated\b/.test(query)
					? "postgraduate"
					: /\b(diploma|gnm|anm|polytechnic|d ?pharm)\b/.test(query)
						? "diploma"
						: /\b(undergraduate|bachelor|bachelors|degree|btech|b tech|b e|beng|b ?pharm|bsc|b sc|b a|llb|ballb|mbbs|bca|bba|bcom|b com|b ed)\b|\bintegrated (mtech|m tech)\b/.test(
									query,
								)
							? "undergraduate"
							: "any";
	const stateRoute = regionalCollegeRoutes[state];
	const matches = subject
		? [...opportunities, ...(stateRoute ? [stateRoute] : [])].filter(
				(item) =>
					(!state ||
						item.templateId !== "verified-mahadbt-dte-ebc-v1" ||
						state === "Maharashtra") &&
					(!item.subjects ||
						item.subjects.includes(subject) ||
						((level === "any" || level === "diploma") &&
							item.diplomaSubjects?.includes(subject))) &&
					(!item.courseQueries || item.courseQueries.some(has)) &&
					(level === "any" || item.levels.includes(level)),
			)
		: [];
	return { subject, level, matches };
}

export function scholarshipFit(
	opportunity: Opportunity,
	subject: Subject,
	level: string,
) {
	if (
		subject === opportunity.prioritySubject &&
		(level === "undergraduate" || level === "any")
	) {
		return "The provider explicitly lists nursing in its undergraduate professional route.";
	}
	return opportunity.courseFit;
}

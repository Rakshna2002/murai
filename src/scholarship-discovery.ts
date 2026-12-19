export type StudyLevel = "any" | "diploma" | "undergraduate" | "postgraduate";
export type Funding = "Government" | "Private";

const subjects = [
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
			"physiotherapy",
			"healthcare",
		],
	},
	{ name: "Law", aliases: ["law", "lawyer", "llb", "llm"] },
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

type Opportunity = {
	templateId: string;
	funding: Funding;
	levels: readonly Exclude<StudyLevel, "any">[];
	subjects?: readonly Subject[];
	prioritySubject?: Subject;
	courseFit: string;
	requirements: string;
	cycle: string;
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
		cycle: "Check the current CSSS listing on the National Scholarship Portal.",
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
		cycle:
			"Check the current AICTE listing on the National Scholarship Portal.",
	},
	{
		templateId: "verified-hdfc-ecss-v1",
		funding: "Private",
		levels: ["diploma", "undergraduate", "postgraduate"],
		prioritySubject: "Nursing",
		courseFit: "ECSS lists diploma and general or professional degree routes.",
		requirements:
			"Check the marks, income, institution and course requirements for your level. Diploma applicants should check the Class 12 condition.",
		cycle:
			"The listed 2026–27 application deadline was 15 December 2026. Check the provider for any update or the next cycle.",
	},
	{
		templateId: "verified-reliance-ug-v1",
		funding: "Private",
		levels: ["undergraduate"],
		courseFit:
			"The undergraduate program accepts applications across subject streams.",
		requirements:
			"Check whether you meet the first-year, full-time degree, income and other provider criteria.",
		cycle:
			"Check the foundation’s scholarship portal for application availability.",
	},
];

function normalize(text: string) {
	return text
		.toLowerCase()
		.normalize("NFKC")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

export function findScholarships(goal: string, preferred: StudyLevel = "any") {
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
	const level: StudyLevel | "doctoral" =
		preferred !== "any"
			? preferred
			: /\b(phd|ph d|doctorate)\b/.test(query)
				? "doctoral"
				: /\b(postgraduate|post graduate|masters|master|mba|mca|m sc|msc|mtech|m tech|llm|mcom)\b/.test(
							query,
						)
					? "postgraduate"
					: /\b(diploma|gnm|anm|polytechnic)\b/.test(query)
						? "diploma"
						: /\b(undergraduate|bachelor|bachelors|degree|btech|b tech|bsc|b sc|llb|mbbs|bca|bba|bcom|b com|b ed)\b/.test(
									query,
								)
							? "undergraduate"
							: "any";
	const matches =
		subject && level !== "doctoral"
			? opportunities.filter(
					(item) =>
						(!item.subjects || item.subjects.includes(subject)) &&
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

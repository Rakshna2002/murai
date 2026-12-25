import { applicationStatus, openedRecently } from "./scholarship-availability";
import { schoolSources } from "./school-scholarships";
import { verifiedTemplate } from "./verified-journeys";

type RuleSet = {
	version: string;
	url: string;
	label: string;
	required: Record<string, string>;
	selection?: string;
	alertCycle?: { starts: string; ends: string };
};

const schoolEcss = {
	version: "2026-27-v1",
	url: schoolSources.ecss,
	label: "2026–27 school component",
	required: {
		class:
			"I’m enrolled in Class I–XII at a private, government or government-aided school.",
		nationality: "I’m an Indian national.",
		marks: "I earned at least 55% in the previous qualifying exam.",
		income: "My annual family income is ₹2.5 lakh or less.",
	},
	selection:
		"The provider gives preference for a personal or family crisis in the last three years that puts study at risk.",
	alertCycle: { starts: "2026-04-01", ends: "2027-03-31" },
} satisfies RuleSet;

export const eligibilityRules: Readonly<Partial<Record<string, RuleSet>>> = {
	"verified-rj-sc-college-v1": {
		version: "2026-27-v1",
		url: schoolSources.rajasthanRules,
		label: "National SC post-matric eligibility guidelines",
		required: {
			domicile: "Rajasthan is my domicile for this application.",
			category:
				"My Scheduled Caste certificate is recognized by Rajasthan for this scheme.",
			course:
				"My institution confirms that my course is recognized for this scholarship.",
		},
	},
	"verified-ts-sc-school-v1": {
		version: "component-1-v1",
		url: `${schoolSources.telanganaPrematric}#page=2`,
		label: "Telangana pre-matric order · Component 1",
		required: {
			class: "I’m studying full-time in Class IX or X.",
			school:
				"My school is covered by the Telangana order and has a UDISE code.",
			category:
				"I have the Scheduled Caste certificate issued through Mee-Seva that the order requires.",
			income: "My parent or guardian’s annual income is ₹2.5 lakh or less.",
			otherAid: "I’m not receiving another government pre-matric scholarship.",
		},
		selection:
			"The order lists a separate additional allowance for students with disabilities.",
	},
	"verified-ts-occupation-school-v1": {
		version: "component-2-v1",
		url: `${schoolSources.telanganaPrematric}#page=2`,
		label: "Telangana pre-matric order · Component 2",
		required: {
			class: "I’m studying full-time in Class I–X.",
			school:
				"My school is covered by the Telangana order and has a UDISE code.",
			occupation:
				"My parent or guardian works in an occupation listed under Component 2 of the order.",
			otherAid: "I’m not receiving another government pre-matric scholarship.",
		},
		selection:
			"This component applies across caste and religion. The order lists a separate additional allowance for students with disabilities.",
	},
	"verified-ecss-school-v1": schoolEcss,
	"verified-depwd-postmatric-v1": {
		version: "2026-27-v1",
		url: schoolSources.depwd,
		label: "DEPwD post-matric eligibility · reviewed December 2026",
		required: {
			course:
				"I’m in Class XI or XII or an eligible diploma, degree or postgraduate course.",
			nationality: "I’m an Indian national.",
			disability:
				"I have a benchmark disability of 40% or more and a UDID card.",
			identity: "I have the Aadhaar documentation listed by the provider.",
			income: "My annual family income is ₹2.5 lakh or less.",
			otherAid: "I’m not receiving another post-matric scholarship or stipend.",
			limits:
				"I meet the provider’s limits on awards per family and per class or academic year.",
			cycle:
				"I checked the current NSP scheme specifications and meet any remaining requirements for this cycle.",
		},
		alertCycle: { starts: "2026-04-01", ends: "2027-03-31" },
	},
	"verified-nmmss-selection-v1": {
		version: "2022-guidelines-v1",
		url: schoolSources.nmms,
		label: "2022 revised guidelines · school and selection rules",
		required: {
			school:
				"My school is a state government, government-aided or local-body school covered by the scheme.",
		},
		selection:
			"State selection tests and reserved places determine selection. Check the Class VII marks rule, its SC/ST relaxation and the income limit in your current state notice.",
	},
	"verified-csss-v1": {
		version: "2025-26-reference-v1",
		url: "https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP2526.pdf#page=1",
		label: "Ministry of Education 2025–26 FAQ · Q1 and Q2",
		required: {
			board:
				"My Class XII result meets the current percentile threshold for my own board and stream.",
			gap: "I meet the current fresh-application rule on breaks after Class XII.",
		},
		selection:
			"In 2025–26, selection used board slots and allocations by stream, gender and SC, ST or OBC category. A horizontal reservation for benchmark disability applied across categories. Check this cycle’s allocation and certificate rules.",
	},
	"verified-tn-bc-school-v1": {
		version: "2026-source-v1",
		url: schoolSources.tamilNadu,
		label: "Tamil Nadu department · post-matric school fee rules",
		required: {
			school:
				"I’m in Class XI or XII at a government or government-aided school in Tamil Nadu.",
		},
		selection:
			"Examination-fee reimbursement depends on the medium and community. For the published BC English-medium route the parental income ceiling is ₹2.5 lakh. See the department’s separate MBC, DNC and Tamil-medium provisions.",
	},
	"verified-rj-sc-school-v1": {
		version: "sc-guidelines-v2",
		url: schoolSources.rajasthanRules,
		label: "SC post-matric guidelines · course groups and eligibility",
		required: {
			domicile: "Rajasthan is my domicile for this application.",
			category:
				"My Scheduled Caste certificate is recognized by Rajasthan for this scheme.",
		},
	},
	"verified-up-obc-school-v1": {
		version: "2026-source-v1",
		url: schoolSources.uttarPradesh,
		label: "Uttar Pradesh district guidance · pre-matric component",
		required: {
			category:
				"My institution confirms that my OBC category and certificate are accepted for the UP pre-matric route.",
		},
	},
};

export type EligibilityAnswer = "yes" | "no";
export type EligibilityAnswers = Partial<Record<string, EligibilityAnswer>>;
export type LocalScholarshipChecks = {
	answers: EligibilityAnswers;
	alerts: boolean;
};
export type ScholarshipCheckChange =
	| { kind: "answer"; key: string; answer?: EligibilityAnswer }
	| { kind: "alerts"; enabled: boolean }
	| { kind: "clear" };
export const emptyScholarshipChecks: LocalScholarshipChecks = {
	answers: {},
	alerts: false,
};

export function applyScholarshipCheckChange(
	previous: LocalScholarshipChecks,
	change: ScholarshipCheckChange,
): LocalScholarshipChecks {
	switch (change.kind) {
		case "answer":
			return normalizeScholarshipChecks({
				...previous,
				answers: { ...previous.answers, [change.key]: change.answer },
			});
		case "alerts":
			return { ...previous, alerts: change.enabled };
		case "clear":
			return emptyScholarshipChecks;
	}
}

export function eligibilityKey(id: string, version: string, field: string) {
	return `${id}/${version}/${field}`;
}

export function normalizeScholarshipChecks(
	value: unknown,
): LocalScholarshipChecks {
	if (
		!value ||
		typeof value !== "object" ||
		!("answers" in value) ||
		!value.answers ||
		typeof value.answers !== "object"
	)
		return emptyScholarshipChecks;
	const input = value.answers as Record<string, unknown>;
	const answers: EligibilityAnswers = {};
	for (const [id, rules] of Object.entries(eligibilityRules)) {
		if (!rules) continue;
		for (const field of Object.keys(rules.required)) {
			const key = eligibilityKey(id, rules.version, field);
			const answer = input[key];
			if (answer === "yes" || answer === "no") answers[key] = answer;
		}
	}
	return { answers, alerts: "alerts" in value && value.alerts === true };
}

export function checkScholarship(id: string, answers: EligibilityAnswers) {
	const rules = eligibilityRules[id];
	if (!rules) return "unknown";
	const values = Object.keys(rules.required).map(
		(field) => answers[eligibilityKey(id, rules.version, field)],
	);
	if (values.includes("no")) return "mismatch";
	return values.every((value) => value === "yes") ? "matches" : "unknown";
}

export function currentMatchingScholarships(
	checks: LocalScholarshipChecks,
	today: string,
) {
	if (!checks.alerts) return [];
	return Object.entries(eligibilityRules).flatMap(([id, rules]) => {
		if (
			!rules?.alertCycle ||
			today < rules.alertCycle.starts ||
			today > rules.alertCycle.ends ||
			checkScholarship(id, checks.answers) !== "matches"
		)
			return [];
		const template = verifiedTemplate(id);
		const status = applicationStatus(id, today);
		return template && status.key === "open" && openedRecently(id, today)
			? [{ template, status }]
			: [];
	});
}

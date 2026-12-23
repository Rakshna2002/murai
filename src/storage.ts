import { delMany, get, set, update } from "idb-keyval";
import { library, type Journey } from "./engine";
import {
	canFollowScholarship,
	normalizeScholarshipFollows,
} from "./scholarship-follows";
import {
	applyScholarshipCheckChange,
	emptyScholarshipChecks,
	normalizeScholarshipChecks,
	type LocalScholarshipChecks,
	type ScholarshipCheckChange,
} from "./scholarship-eligibility";
const key = "murai-v1";
const followedKey = "murai-scholarship-follows-v1";
const checksKey = "murai-scholarship-checks-v1";
export async function load() {
	const data = await get(key);
	return data === undefined ? null : library.parse(data);
}
export function save(list: Journey[]) {
	return set(key, library.parse(list));
}
export function clear() {
	return delMany([key, followedKey, checksKey]);
}

export async function loadScholarshipChecks() {
	return normalizeScholarshipChecks(await get(checksKey));
}

export async function changeScholarshipChecks(change: ScholarshipCheckChange) {
	let next: LocalScholarshipChecks = emptyScholarshipChecks;
	await update<unknown>(checksKey, (saved) => {
		next = applyScholarshipCheckChange(normalizeScholarshipChecks(saved), change);
		return next;
	});
	return next;
}

export async function loadScholarshipFollows() {
	return normalizeScholarshipFollows(await get(followedKey));
}

export async function setScholarshipFollow(id: string, shouldFollow: boolean) {
	if (!canFollowScholarship(id)) throw Error("Unknown scholarship follow");
	let next: string[] = [];
	await update<unknown>(followedKey, (saved) => {
		const previous = normalizeScholarshipFollows(saved).filter(
			(item) => item !== id,
		);
		next = shouldFollow ? [...previous, id] : previous;
		return next;
	});
	return next;
}

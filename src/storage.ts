import { get, set, del } from "idb-keyval";
import { library, type Journey } from "./engine";
const key = "murai-v1";
export async function load() {
	const data = await get(key);
	return data === undefined ? null : library.parse(data);
}
export function save(list: Journey[]) {
	return set(key, library.parse(list));
}
export function clear() {
	return del(key);
}

export const accountProject = import.meta.env.VITE_SUPABASE_URL;
export const accountKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const endpoint =
	typeof accountProject === "string" ? URL.parse(accountProject) : null;

export const accountAvailable =
	import.meta.env.MODE !== "standalone" &&
	typeof location !== "undefined" &&
	location.protocol !== "file:" &&
	endpoint?.protocol === "https:" &&
	endpoint.origin === accountProject &&
	typeof accountKey === "string" &&
	accountKey.startsWith("sb_publishable_");

export const accountDeletionAvailable =
	accountAvailable && import.meta.env.VITE_SUPABASE_ACCOUNT_DELETION === "true";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { accountAvailable, accountKey, accountProject } from "./account-config";
import { accountCopy, type AccountProgress } from "./account-progress";

type AccountDatabase = {
	public: {
		Tables: {
			murai_account_progress: {
				Row: {
					user_id: string;
					revision: string;
					progress: AccountProgress | null;
				};
				Insert: never;
				Update: never;
				Relationships: [];
			};
		};
		Views: Record<never, never>;
		Functions: {
			murai_write_account_progress: {
				Args: {
					expected_revision: string | null;
					next_progress: AccountProgress | null;
				};
				Returns: string | null;
			};
		};
	};
};
let client: ReturnType<typeof createClient<AccountDatabase>> | undefined;
export function accountClient() {
	if (!accountAvailable) throw Error("Account service is not configured");
	client ??= createClient<AccountDatabase>(accountProject, accountKey, {
		auth: { persistSession: false, detectSessionInUrl: false },
	});
	return client;
}

async function accountDataClient(userId: string) {
	const { data, error } = await accountClient().auth.getSession();
	const session = data.session;
	if (error || session?.user.id !== userId) throw Error("The account changed");
	return createClient<AccountDatabase>(accountProject, accountKey, {
		accessToken: async () => session.access_token,
	});
}

export async function readAccountCopy(userId: string) {
	const database = await accountDataClient(userId);
	const { data, error } = await database
		.from("murai_account_progress")
		.select("revision, progress")
		.maybeSingle();
	if (error) throw error;
	return accountCopy.nullable().parse(data);
}

export async function writeAccountCopy(
	userId: string,
	revision: string | null,
	progress: AccountProgress | null,
) {
	const database = await accountDataClient(userId);
	const { data, error } = await database.rpc("murai_write_account_progress", {
		expected_revision: revision,
		next_progress: progress,
	});
	if (error) throw error;
	return z.uuid().nullable().parse(data);
}

export async function deleteAccount(userId: string) {
	const database = await accountDataClient(userId);
	const { data, error } = await database.functions.invoke(
		"murai-delete-account",
		{
			method: "POST",
			headers: { "x-murai-confirm": "delete-account" },
		},
	);
	if (error) throw error;
	z.strictObject({ deleted: z.literal(true) }).parse(data);
}

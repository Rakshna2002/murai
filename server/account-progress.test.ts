import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";

const alice = "e32f8750-8616-43d4-88d0-1b110008aec4";
const bob = "32f488c0-5265-4af5-a12f-99b565236953";
const pg = new PGlite();

beforeAll(async () => {
	await pg.exec(`
		create role anon;
		create role authenticated;
		create schema auth;
		create table auth.users (id uuid primary key);
		create function auth.uid() returns uuid language sql stable as $$
			select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
		$$;
		grant usage on schema auth to authenticated;
	`);
	await pg.query("insert into auth.users values ($1), ($2)", [alice, bob]);
	await pg.exec(
		await readFile(
			new URL(
				"../supabase/migrations/202612200001_account_progress.sql",
				import.meta.url,
			),
			"utf8",
		),
	);
});

afterAll(async () => pg.close());

async function asUser(id: string) {
	await pg.exec("reset role; set role authenticated");
	await pg.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
}

async function write(revision: string | null, progress: unknown) {
	const data = await pg.query<{ revision: string | null }>(
		"select public.murai_write_account_progress($1, $2) as revision",
		[revision, progress === null ? null : JSON.stringify(progress)],
	);
	return data.rows[0].revision;
}

const view = () =>
	pg.query<{ revision: string; progress: unknown }>(
		"select revision, progress from public.murai_account_progress",
	);

test("PostgreSQL protects owner reads, compare-and-set writes and removal", async () => {
	await pg.exec("set role anon");
	await expect(view()).rejects.toMatchObject({ code: "42501" });
	await expect(write(null, {})).rejects.toMatchObject({ code: "42501" });
	await asUser("");
	await expect(write(null, {})).rejects.toMatchObject({ code: "42501" });

	await asUser(alice);
	const progress = { "verified-csss-v1": 1 };
	const initial = await write(null, progress);
	expect(initial).toEqual(expect.any(String));
	expect((await view()).rows).toEqual([{ revision: initial, progress }]);
	expect(await write(null, {})).toBeNull();
	await expect(
		pg.exec("update public.murai_account_progress set progress = '{}'::jsonb"),
	).rejects.toMatchObject({ code: "42501" });
	await expect(write(initial, { notes: "private" })).rejects.toMatchObject({
		code: "22023",
	});

	await asUser(bob);
	expect((await view()).rows).toEqual([]);
	expect(await write(initial, progress)).toBeNull();
	const bobRevision = await write(null, { "verified-csss-v1": 2 });
	expect(bobRevision).not.toBe(initial);
	expect((await view()).rows[0].progress).toEqual({ "verified-csss-v1": 2 });

	await asUser(alice);
	expect((await view()).rows[0].progress).toEqual(progress);
	const cleared = await write(initial, null);
	expect(cleared).not.toBe(initial);
	expect((await view()).rows).toEqual([{ revision: cleared, progress: null }]);
	expect(await write(initial, progress)).toBeNull();
	expect(await write(null, progress)).toBeNull();
	expect(await write(cleared, progress)).toEqual(expect.any(String));

	await pg.exec("reset role");
	await pg.query("delete from auth.users where id = $1", [alice]);
	await asUser(alice);
	expect((await view()).rows).toEqual([]);
	await expect(write(null, progress)).rejects.toMatchObject({ code: "23503" });
	await asUser(bob);
	expect((await view()).rows).toHaveLength(1);
});

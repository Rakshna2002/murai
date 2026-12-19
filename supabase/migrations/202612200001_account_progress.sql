begin;

create table public.murai_account_progress (
    user_id uuid primary key references auth.users (id) on delete cascade,
    revision uuid not null default gen_random_uuid(),
    progress jsonb
);

alter table public.murai_account_progress enable row level security;
revoke all on table public.murai_account_progress from public, anon, authenticated;
grant select (revision, progress) on table public.murai_account_progress to authenticated;

create policy "Read own Murai progress"
    on public.murai_account_progress for select to authenticated
    using ((select auth.uid()) = user_id);

create function public.murai_write_account_progress(expected_revision uuid, next_progress jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    account_id uuid := auth.uid();
    written_revision uuid;
begin
    if account_id is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;

    -- A null copy erases progress while retaining a revision to block stale writes.
    if next_progress is not null then
        if pg_catalog.jsonb_typeof(next_progress) <> 'object'
           or pg_catalog.pg_column_size(next_progress) > 8192 then
            raise exception 'Invalid progress snapshot' using errcode = '22023';
        end if;
        if (select count(*) from pg_catalog.jsonb_each(next_progress)) > 50
           or exists (
               select 1 from pg_catalog.jsonb_each(next_progress) as entry(template_id, completed)
               where length(template_id) > 80
                  or template_id !~ '^verified-[a-z0-9]+(-[a-z0-9]+)*-v[1-9][0-9]*$'
                  or pg_catalog.jsonb_typeof(completed) <> 'number'
                  or completed::text !~ '^(0|[1-9]|[12][0-9]|30)$'
           ) then
            raise exception 'Invalid progress snapshot' using errcode = '22023';
        end if;
    end if;

    if expected_revision is null then
        insert into public.murai_account_progress (user_id, progress)
        values (account_id, next_progress)
        on conflict (user_id) do nothing
        returning revision into written_revision;
    else
        update public.murai_account_progress
        set revision = pg_catalog.gen_random_uuid(), progress = next_progress
        where user_id = account_id and revision = expected_revision
        returning revision into written_revision;
    end if;

    return written_revision;
end;
$$;

revoke all on function public.murai_write_account_progress(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.murai_write_account_progress(uuid, jsonb) to authenticated;

commit;

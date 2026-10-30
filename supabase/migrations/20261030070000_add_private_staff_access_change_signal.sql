create table if not exists public.staff_access_version (
  id smallint primary key check (id = 1),
  version bigint not null default 1,
  changed_at timestamptz not null default now()
);

insert into public.staff_access_version (id, version)
values (1, 1)
on conflict (id) do nothing;

alter table public.staff_access_version enable row level security;
revoke all on public.staff_access_version from public, anon, authenticated;
grant select on public.staff_access_version to authenticated;
drop policy if exists "MOON staff read access version" on public.staff_access_version;
create policy "MOON staff read access version"
  on public.staff_access_version for select to authenticated
  using (private.current_moon_role() is not null);

create or replace function private.bump_staff_access_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.staff_access_version (id, version, changed_at)
  values (1, 2, now())
  on conflict (id) do update
    set version = public.staff_access_version.version + 1,
        changed_at = now();
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.bump_staff_access_version() from public, anon, authenticated;

drop trigger if exists moon_staff_access_version on public.profiles;
create trigger moon_staff_access_version
  after insert or delete or update of role, email, display_name on public.profiles
  for each row execute function private.bump_staff_access_version();

do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime'
         and schemaname='public'
         and tablename='staff_access_version'
     ) then
    alter publication supabase_realtime add table public.staff_access_version;
  end if;
end $$;

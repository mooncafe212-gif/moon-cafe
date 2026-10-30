alter table public.profiles
  add column if not exists last_seen_at timestamptz;

update public.profiles set role='manager' where role='admin';
update public.profiles set role='worker' where role='editor';

alter table public.profiles alter column role set default 'worker';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('owner','manager','worker'));

create or replace function private.current_moon_role()
returns text
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = auth.uid() limit 1
$$;

create or replace function private.moon_can_edit()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(private.current_moon_role() in ('owner','manager'), false)
$$;

create or replace function private.moon_is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(private.current_moon_role() in ('owner','manager'), false)
$$;

create or replace function private.moon_is_owner()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(private.current_moon_role() = 'owner', false)
$$;

revoke all on function private.current_moon_role() from public, anon, authenticated;
revoke all on function private.moon_can_edit() from public, anon, authenticated;
revoke all on function private.moon_is_admin() from public, anon, authenticated;
revoke all on function private.moon_is_owner() from public, anon, authenticated;
grant execute on function private.current_moon_role() to authenticated;
grant execute on function private.moon_can_edit() to authenticated;
grant execute on function private.moon_is_admin() to authenticated;
grant execute on function private.moon_is_owner() to authenticated;

drop policy if exists "users read own profile and admins read all" on public.profiles;
create policy "users read own profile and managers read all"
  on public.profiles for select to authenticated
  using ((id = (select auth.uid())) or private.moon_is_admin());

drop policy if exists "editors write audit log" on public.audit_logs;
create policy "managers write audit log"
  on public.audit_logs for insert to authenticated
  with check (private.moon_can_edit() and actor_id = (select auth.uid()));

do $$
declare
  table_name text;
  tables_to_publish text[] := array[
    'menu_categories','menu_items','menu_variants','offers','offer_items',
    'promo_codes','site_settings_public','site_settings_drafts','tour_steps',
    'profiles','audit_logs'
  ];
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime') then
    foreach table_name in array tables_to_publish loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname='supabase_realtime'
          and schemaname='public'
          and tablename=table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end $$;

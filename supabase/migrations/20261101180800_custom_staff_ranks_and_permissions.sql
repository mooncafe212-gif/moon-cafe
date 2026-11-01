create table if not exists public.staff_roles (
  slug text primary key,
  label text not null check (char_length(btrim(label)) between 2 and 40),
  rank integer not null check (rank between 10 and 999),
  permissions text[] not null default '{}'::text[],
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_roles_slug_check check (slug ~ '^[a-z][a-z0-9_-]{1,39}$')
);

insert into public.staff_roles (slug,label,rank,permissions,is_system,is_active)
values
 ('owner','Owner',999,array['*']::text[],true,true),
 ('manager','Manager',500,array['staff.view','staff.invite','staff.manage','menu.view','menu.edit','menu.availability','offers.edit','branding.edit','content.edit','tour.edit','analytics.view','reviews.moderate','codes.edit']::text[],true,true),
 ('worker','Worker',100,array['menu.view','menu.availability']::text[],true,true)
on conflict (slug) do update set label=excluded.label,rank=excluded.rank,permissions=excluded.permissions,is_system=true,is_active=true,updated_at=now();

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles drop constraint if exists profiles_role_fkey;
alter table public.profiles add constraint profiles_role_fkey foreign key (role) references public.staff_roles(slug) on update cascade on delete restrict;

alter table public.staff_roles enable row level security;
revoke all on table public.staff_roles from anon, authenticated;
grant select on table public.staff_roles to authenticated;
drop policy if exists "MOON staff read available ranks" on public.staff_roles;
create policy "MOON staff read available ranks" on public.staff_roles for select to authenticated using (private.current_moon_role() is not null);

create or replace function private.current_moon_role()
returns text language sql stable security definer set search_path = ''
as $function$
  select p.role from public.profiles p
  join public.staff_roles r on r.slug=p.role and r.is_active=true
  where p.id=(select auth.uid()) and p.is_active=true limit 1
$function$;

create or replace function private.moon_has_permission(requested_permission text)
returns boolean language sql stable security definer set search_path = ''
as $function$
  select coalesce(exists(
    select 1 from public.profiles p join public.staff_roles r on r.slug=p.role
    where p.id=(select auth.uid()) and p.is_active=true and r.is_active=true
      and (requested_permission=any(r.permissions) or '*'=any(r.permissions))
  ),false)
$function$;

create or replace function private.moon_has_any_permission(requested_permissions text[])
returns boolean language sql stable security definer set search_path = ''
as $function$
  select coalesce(exists(
    select 1 from public.profiles p join public.staff_roles r on r.slug=p.role
    where p.id=(select auth.uid()) and p.is_active=true and r.is_active=true
      and ('*'=any(r.permissions) or r.permissions && requested_permissions)
  ),false)
$function$;

create or replace function private.moon_can_edit()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select private.moon_has_any_permission(array['menu.edit','offers.edit','branding.edit','content.edit','tour.edit','reviews.moderate','codes.edit']::text[])
$function$;

create or replace function private.moon_is_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select private.moon_has_permission('staff.view')
$function$;

create or replace function private.moon_is_owner()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select coalesce(private.current_moon_role()='owner',false)
$function$;

revoke all on function private.current_moon_role() from public, anon, authenticated;
revoke all on function private.moon_has_permission(text) from public, anon, authenticated;
revoke all on function private.moon_has_any_permission(text[]) from public, anon, authenticated;
revoke all on function private.moon_can_edit() from public, anon, authenticated;
revoke all on function private.moon_is_admin() from public, anon, authenticated;
revoke all on function private.moon_is_owner() from public, anon, authenticated;
grant execute on function private.current_moon_role() to authenticated;
grant execute on function private.moon_has_permission(text) to authenticated;
grant execute on function private.moon_has_any_permission(text[]) to authenticated;
grant execute on function private.moon_can_edit() to authenticated;
grant execute on function private.moon_is_admin() to authenticated;
grant execute on function private.moon_is_owner() to authenticated;

create or replace function private.bump_staff_roles_access_version()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  insert into public.staff_access_version (id,version,changed_at) values (1,3,now())
  on conflict (id) do update set version=public.staff_access_version.version+1,changed_at=now();
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$function$;

drop trigger if exists moon_staff_roles_access_version on public.staff_roles;
create trigger moon_staff_roles_access_version after insert or update or delete on public.staff_roles
for each row execute function private.bump_staff_roles_access_version();

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='staff_roles')
    and exists(select 1 from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.staff_roles;
  end if;
end $$;

comment on table public.staff_roles is 'MOON staff ranks and permission bundles. Mutations are performed only by the authenticated manage-staff Edge Function.';
comment on column public.staff_roles.permissions is 'Allowed application permissions for this rank; owner wildcard is reserved for the system owner rank.';

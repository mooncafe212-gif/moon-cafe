-- Harden the MOON RLS authorization helper functions.
-- Move SECURITY DEFINER helpers out of the exposed public schema, only grant
-- invocation to authenticated staff, and restrict content-management policies
-- to authenticated sessions.

create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.current_moon_role()
returns text
language sql stable security definer set search_path = ''
as $$ select role from public.profiles where id = auth.uid() limit 1 $$;

create or replace function private.moon_can_edit()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_moon_role() in ('owner','admin','editor'), false) $$;

create or replace function private.moon_is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_moon_role() in ('owner','admin'), false) $$;

create or replace function private.moon_is_owner()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_moon_role() = 'owner', false) $$;

revoke all on function private.current_moon_role() from public, anon, authenticated;
revoke all on function private.moon_can_edit() from public, anon, authenticated;
revoke all on function private.moon_is_admin() from public, anon, authenticated;
revoke all on function private.moon_is_owner() from public, anon, authenticated;
grant execute on function private.current_moon_role() to authenticated;
grant execute on function private.moon_can_edit() to authenticated;
grant execute on function private.moon_is_admin() to authenticated;
grant execute on function private.moon_is_owner() to authenticated;

drop policy if exists "admins manage published site settings" on public.site_settings_public;
create policy "admins manage published site settings" on public.site_settings_public
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage settings drafts" on public.site_settings_drafts;
create policy "admins manage settings drafts" on public.site_settings_drafts
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage categories" on public.menu_categories;
create policy "admins manage categories" on public.menu_categories
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage menu items" on public.menu_items;
create policy "admins manage menu items" on public.menu_items
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage variants" on public.menu_variants;
create policy "admins manage variants" on public.menu_variants
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage offers" on public.offers;
create policy "admins manage offers" on public.offers
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage offer items" on public.offer_items;
create policy "admins manage offer items" on public.offer_items
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "admins manage tour steps" on public.tour_steps;
create policy "admins manage tour steps" on public.tour_steps
  for all to authenticated using (private.moon_can_edit()) with check (private.moon_can_edit());

drop policy if exists "users read own profile and admins read all" on public.profiles;
create policy "users read own profile and admins read all" on public.profiles
  for select to authenticated using (id = auth.uid() or private.moon_is_admin());

drop policy if exists "owners update profiles" on public.profiles;
create policy "owners update profiles" on public.profiles
  for update to authenticated using (private.moon_is_owner()) with check (private.moon_is_owner());

drop policy if exists "owners insert profiles" on public.profiles;
create policy "owners insert profiles" on public.profiles
  for insert to authenticated with check (private.moon_is_owner());

drop policy if exists "admins read audit log" on public.audit_logs;
create policy "admins read audit log" on public.audit_logs
  for select to authenticated using (private.moon_is_admin());

drop policy if exists "editors write audit log" on public.audit_logs;
create policy "editors write audit log" on public.audit_logs
  for insert to authenticated with check (private.moon_can_edit() and actor_id = auth.uid());

revoke all on function public.current_moon_role() from public, anon, authenticated;
revoke all on function public.moon_can_edit() from public, anon, authenticated;
revoke all on function public.moon_is_admin() from public, anon, authenticated;
revoke all on function public.moon_is_owner() from public, anon, authenticated;
drop function public.current_moon_role();
drop function public.moon_can_edit();
drop function public.moon_is_admin();
drop function public.moon_is_owner();

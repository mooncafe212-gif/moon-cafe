drop policy if exists "admins manage categories" on public.menu_categories;
create policy "MOON menu editors manage categories" on public.menu_categories for all to authenticated
using (private.moon_has_permission('menu.edit')) with check (private.moon_has_permission('menu.edit'));

drop policy if exists "admins manage menu items" on public.menu_items;
create policy "MOON menu editors manage items" on public.menu_items for all to authenticated
using (private.moon_has_permission('menu.edit')) with check (private.moon_has_permission('menu.edit'));

drop policy if exists "admins manage variants" on public.menu_variants;
create policy "MOON menu editors manage variants" on public.menu_variants for all to authenticated
using (private.moon_has_permission('menu.edit')) with check (private.moon_has_permission('menu.edit'));

drop policy if exists "admins manage offer items" on public.offer_items;
create policy "MOON offer editors manage offer items" on public.offer_items for all to authenticated
using (private.moon_has_permission('offers.edit')) with check (private.moon_has_permission('offers.edit'));

drop policy if exists "admins manage offers" on public.offers;
create policy "MOON offer editors manage offers" on public.offers for all to authenticated
using (private.moon_has_permission('offers.edit')) with check (private.moon_has_permission('offers.edit'));

drop policy if exists "MOON staff manage promo codes" on public.promo_codes;
create policy "MOON code editors manage promo codes" on public.promo_codes for all to authenticated
using (private.moon_has_permission('codes.edit')) with check (private.moon_has_permission('codes.edit'));

drop policy if exists "admins manage settings drafts" on public.site_settings_drafts;
create policy "MOON settings editors manage drafts" on public.site_settings_drafts for all to authenticated
using (private.moon_has_any_permission(array['branding.edit','content.edit']::text[]))
with check (private.moon_has_any_permission(array['branding.edit','content.edit']::text[]));

drop policy if exists "admins manage published site settings" on public.site_settings_public;
create policy "MOON settings editors publish settings" on public.site_settings_public for all to authenticated
using (private.moon_has_any_permission(array['branding.edit','content.edit']::text[]))
with check (private.moon_has_any_permission(array['branding.edit','content.edit']::text[]));

drop policy if exists "admins manage tour steps" on public.tour_steps;
create policy "MOON tour editors manage tour steps" on public.tour_steps for all to authenticated
using (private.moon_has_permission('tour.edit')) with check (private.moon_has_permission('tour.edit'));

drop policy if exists "MOON staff moderates reviews" on public.customer_reviews;
create policy "MOON review moderators update reviews" on public.customer_reviews for update to authenticated
using (private.moon_has_permission('reviews.moderate'))
with check (private.moon_has_permission('reviews.moderate') and status=any(array['pending','approved','hidden']::text[]));

drop policy if exists "MOON staff reads review inbox" on public.customer_reviews;
create policy "MOON review moderators read inbox" on public.customer_reviews for select to authenticated
using (private.moon_has_permission('reviews.moderate'));

drop policy if exists "MOON staff reads analytics" on public.site_analytics_events;
create policy "MOON analytics readers view analytics" on public.site_analytics_events for select to authenticated
using (private.moon_has_permission('analytics.view'));

drop policy if exists "admins read audit log" on public.audit_logs;
create policy "MOON staff viewers read audit log" on public.audit_logs for select to authenticated
using (private.moon_has_permission('staff.view'));

drop policy if exists "managers write audit log" on public.audit_logs;
create policy "MOON staff write own audit log" on public.audit_logs for insert to authenticated
with check (private.current_moon_role() is not null and actor_id=(select auth.uid()));

drop policy if exists "users read own profile and managers read all" on public.profiles;
create policy "MOON staff view own and assigned team" on public.profiles for select to authenticated
using ((id=(select auth.uid())) or private.moon_has_permission('staff.view'));

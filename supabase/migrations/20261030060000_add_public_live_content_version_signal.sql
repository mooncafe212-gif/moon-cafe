create table if not exists public.site_live_version (
  id smallint primary key check (id = 1),
  version bigint not null default 1,
  changed_at timestamptz not null default now()
);

insert into public.site_live_version (id, version)
values (1, 1)
on conflict (id) do nothing;

alter table public.site_live_version enable row level security;
revoke all on public.site_live_version from public, anon, authenticated;
grant select on public.site_live_version to anon, authenticated;
drop policy if exists "public reads live content version" on public.site_live_version;
create policy "public reads live content version"
  on public.site_live_version for select to anon, authenticated
  using (true);

create or replace function private.bump_site_live_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.site_live_version (id, version, changed_at)
  values (1, 2, now())
  on conflict (id) do update
    set version = public.site_live_version.version + 1,
        changed_at = now();
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.bump_site_live_version() from public, anon, authenticated;

drop trigger if exists moon_live_version_menu_categories on public.menu_categories;
create trigger moon_live_version_menu_categories
  after insert or update or delete on public.menu_categories
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_menu_items on public.menu_items;
create trigger moon_live_version_menu_items
  after insert or update or delete on public.menu_items
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_menu_variants on public.menu_variants;
create trigger moon_live_version_menu_variants
  after insert or update or delete on public.menu_variants
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_offers on public.offers;
create trigger moon_live_version_offers
  after insert or update or delete on public.offers
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_offer_items on public.offer_items;
create trigger moon_live_version_offer_items
  after insert or update or delete on public.offer_items
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_promo_codes on public.promo_codes;
create trigger moon_live_version_promo_codes
  after insert or update or delete on public.promo_codes
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_site_settings on public.site_settings_public;
create trigger moon_live_version_site_settings
  after insert or update or delete on public.site_settings_public
  for each row execute function private.bump_site_live_version();

drop trigger if exists moon_live_version_tour_steps on public.tour_steps;
create trigger moon_live_version_tour_steps
  after insert or update or delete on public.tour_steps
  for each row execute function private.bump_site_live_version();

do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime'
         and schemaname='public'
         and tablename='site_live_version'
     ) then
    alter publication supabase_realtime add table public.site_live_version;
  end if;
end $$;

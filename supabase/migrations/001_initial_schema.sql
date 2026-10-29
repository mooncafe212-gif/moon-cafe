-- MOON Café initial schema. Run in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'MOON Team',
  role text not null default 'editor' check (role in ('owner','admin','editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.current_moon_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() limit 1 $$;

create or replace function public.moon_can_edit()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.current_moon_role() in ('owner','admin','editor'), false) $$;

create or replace function public.moon_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.current_moon_role() in ('owner','admin'), false) $$;

create or replace function public.moon_is_owner()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.current_moon_role() = 'owner', false) $$;

create table if not exists public.site_settings_public (
  id text primary key default 'main' check (id = 'main'),
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.site_settings_drafts (
  id text primary key default 'main' check (id = 'main'),
  config jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text not null default '',
  base_price numeric(10,2) not null check (base_price >= 0),
  currency text not null default 'EGP',
  tags text[] not null default '{}',
  allergens text[] not null default '{}',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.menu_variants (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  sort_order integer not null default 0,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  offer_type text not null default 'bundle' check (offer_type in ('percentage','fixed_discount','bundle','fixed_price')),
  discount_amount numeric(10,2),
  offer_price numeric(10,2),
  image_url text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  timezone text not null default 'Africa/Cairo',
  terms text not null default '',
  status text not null default 'draft' check (status in ('draft','active','paused')),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.offer_items (
  offer_id uuid not null references public.offers(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  primary key (offer_id, menu_item_id)
);

create table if not exists public.tour_steps (
  id uuid primary key default gen_random_uuid(),
  step_key text not null unique,
  title text not null,
  body text not null,
  icon text not null default '✦',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.site_settings_public enable row level security;
alter table public.site_settings_drafts enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.menu_variants enable row level security;
alter table public.offers enable row level security;
alter table public.offer_items enable row level security;
alter table public.tour_steps enable row level security;
alter table public.audit_logs enable row level security;

-- Public read policies expose only live/published content.
drop policy if exists "public reads published site settings" on public.site_settings_public;
create policy "public reads published site settings" on public.site_settings_public for select using (true);
drop policy if exists "admins manage published site settings" on public.site_settings_public;
create policy "admins manage published site settings" on public.site_settings_public for all using (public.moon_can_edit()) with check (public.moon_can_edit());
drop policy if exists "admins manage settings drafts" on public.site_settings_drafts;
create policy "admins manage settings drafts" on public.site_settings_drafts for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads published categories" on public.menu_categories;
create policy "public reads published categories" on public.menu_categories for select using (is_published = true);
drop policy if exists "admins manage categories" on public.menu_categories;
create policy "admins manage categories" on public.menu_categories for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads published menu items" on public.menu_items;
create policy "public reads published menu items" on public.menu_items for select using (is_published = true);
drop policy if exists "admins manage menu items" on public.menu_items;
create policy "admins manage menu items" on public.menu_items for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads available variants for published items" on public.menu_variants;
create policy "public reads available variants for published items" on public.menu_variants for select using (is_available = true and exists(select 1 from public.menu_items i where i.id = menu_item_id and i.is_published = true));
drop policy if exists "admins manage variants" on public.menu_variants;
create policy "admins manage variants" on public.menu_variants for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads current offers" on public.offers;
create policy "public reads current offers" on public.offers for select using (is_published = true and status = 'active' and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()));
drop policy if exists "admins manage offers" on public.offers;
create policy "admins manage offers" on public.offers for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads items for current offers" on public.offer_items;
create policy "public reads items for current offers" on public.offer_items for select using (exists(select 1 from public.offers o where o.id = offer_id and o.is_published = true and o.status = 'active' and (o.starts_at is null or o.starts_at <= now()) and (o.ends_at is null or o.ends_at >= now())));
drop policy if exists "admins manage offer items" on public.offer_items;
create policy "admins manage offer items" on public.offer_items for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "public reads published tour steps" on public.tour_steps;
create policy "public reads published tour steps" on public.tour_steps for select using (is_published = true);
drop policy if exists "admins manage tour steps" on public.tour_steps;
create policy "admins manage tour steps" on public.tour_steps for all using (public.moon_can_edit()) with check (public.moon_can_edit());

drop policy if exists "users read own profile and admins read all" on public.profiles;
create policy "users read own profile and admins read all" on public.profiles for select using (id = auth.uid() or public.moon_is_admin());
drop policy if exists "admins update profiles" on public.profiles;
drop policy if exists "owners update profiles" on public.profiles;
create policy "owners update profiles" on public.profiles for update using (public.moon_is_owner()) with check (public.moon_is_owner());
drop policy if exists "admins insert profiles" on public.profiles;
drop policy if exists "owners insert profiles" on public.profiles;
create policy "owners insert profiles" on public.profiles for insert with check (public.moon_is_owner());

drop policy if exists "admins read audit log" on public.audit_logs;
create policy "admins read audit log" on public.audit_logs for select using (public.moon_is_admin());
drop policy if exists "editors write audit log" on public.audit_logs;
create policy "editors write audit log" on public.audit_logs for insert with check (public.moon_can_edit() and actor_id = auth.uid());

-- Starter public settings. Replace contact info, logo, hours and sample content before launch.
insert into public.site_settings_public (id, config) values ('main', '{
  "brandName":"MOON", "tagline":"CAFÉ · COFFEE · SLOW MOMENTS", "currency":"EGP", "locale":"en-EG",
  "accent":"#9b6a46", "ink":"#20211f", "paper":"#f6f3ed", "announcement":"A little moment of MOON. Your everyday coffee, made thoughtful.",
  "heroTitle":"A little slower. A little better.", "heroDescription":"Thoughtful coffee, made with care. Find your usual, discover something new, and stay for the moment.",
  "heroImage":"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=88",
  "aboutTitle":"Good coffee. Good company. A moment to yourself.", "aboutText":"MOON is a place for little rituals — carefully made drinks, thoughtful details, and time that feels like your own.",
  "address":"Add the café address in the admin", "phone":"", "whatsapp":"", "instagram":"", "openingHours":"Add opening hours in the admin", "tourEnabled":true
}'::jsonb) on conflict (id) do nothing;
insert into public.site_settings_drafts (id, config) select id, config from public.site_settings_public on conflict (id) do nothing;

insert into public.menu_categories (name, slug, description, sort_order, is_published) values
 ('Coffee','coffee','Espresso classics and familiar favourites.',1,true),
 ('Iced drinks','iced-drinks','Cold, bright, and made for slow afternoons.',2,true),
 ('Tea & more','tea-more','Gentle sips and something different.',3,true),
 ('Something sweet','something-sweet','A little treat for the table.',4,true)
on conflict (slug) do nothing;

insert into public.menu_items (category_id,name,slug,description,image_url,base_price,currency,tags,is_available,is_featured,is_published,sort_order)
select c.id, v.name, v.slug, v.description, v.image_url, v.price, 'EGP', v.tags, true, v.featured, true, v.sort_order
from (values
 ('coffee','Flat White','flat-white','Velvety milk, a double shot, a beautifully balanced cup.','https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=85',105::numeric,array['bestseller']::text[],true,1),
 ('iced-drinks','Iced Spanish Latte','iced-spanish-latte','Espresso, chilled milk, and a softly sweet finish.','https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=85',135::numeric,array['popular','iced']::text[],true,2),
 ('coffee','Pistachio Latte','pistachio-latte','A nutty, silky latte with a little extra indulgence.','https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=85',150::numeric,array['signature']::text[],false,3),
 ('something-sweet','Butter Croissant','butter-croissant','Flaky layers, golden edges, baked for the morning.','https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=85',85::numeric,array['fresh']::text[],false,4),
 ('iced-drinks','Iced Matcha','iced-matcha','Smooth matcha over ice with your choice of milk.','https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=85',145::numeric,array['iced','matcha']::text[],false,5),
 ('tea-more','Peach Iced Tea','peach-iced-tea','Black tea, a little peach, and a bright finish.','https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',110::numeric,array['refreshing']::text[],false,6),
 ('coffee','Cortado','cortado','Rich espresso softened with just the right amount of milk.','https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=85',95::numeric,array['classic']::text[],false,7),
 ('something-sweet','Basque Cheesecake','basque-cheesecake','Creamy in the middle, caramelised on top.','https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=85',155::numeric,array['dessert']::text[],false,8)
) as v(category_slug,name,slug,description,image_url,price,tags,featured,sort_order)
join public.menu_categories c on c.slug = v.category_slug
on conflict (slug) do nothing;

insert into public.offers (title,slug,description,offer_type,offer_price,image_url,terms,status,is_published,sort_order)
values ('The slow morning','slow-morning','Your coffee and a freshly baked croissant, made for unhurried starts.','bundle',169,'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85','Sample offer: confirm actual price, eligible items, dates, and terms before launch.','paused',false,1),
       ('An afternoon pause','afternoon-pause','A chilled signature drink and a little something sweet.','bundle',199,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=85','Sample offer: confirm actual price, eligible items, dates, and terms before launch.','paused',false,2)
on conflict (slug) do nothing;

insert into public.tour_steps (step_key,title,body,icon,sort_order,is_published) values
 ('welcome','Welcome to MOON','A little introduction to our menu, current offers, and the small details that make a visit easy.','◐',1,true),
 ('menu','Explore the menu','Browse categories, search your favourites, and see prices before you visit.','☕',2,true),
 ('offers','Find something special','Keep an eye on seasonal treats and limited-time combinations.','✦',3,true),
 ('visit','Come say hello','Find the café details and opening hours before you make your way over.','⌁',4,true)
on conflict (step_key) do nothing;

-- Restrict access by table privilege in addition to RLS.
grant select on public.site_settings_public, public.menu_categories, public.menu_items, public.menu_variants, public.offers, public.offer_items, public.tour_steps to anon, authenticated;
-- Authenticated content editors need table privileges as well as RLS policies to publish changes.
grant insert, update, delete on public.site_settings_public to authenticated;
grant select, insert, update, delete on public.site_settings_drafts, public.menu_categories, public.menu_items, public.menu_variants, public.offers, public.offer_items, public.tour_steps to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.audit_logs to authenticated;

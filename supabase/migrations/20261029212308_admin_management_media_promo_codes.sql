-- Expand MOON Control with managed image uploads, editable categories, and promotional codes.
alter table public.menu_categories
  add column if not exists image_url text not null default '';

create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid null references public.offers(id) on delete set null,
  code text not null unique,
  title text not null default '',
  description text not null default '',
  discount_type text not null default 'percentage'
    check (discount_type in ('percentage','fixed_amount','free_item')),
  discount_value numeric not null default 0 check (discount_value >= 0),
  minimum_spend numeric not null default 0 check (minimum_spend >= 0),
  usage_limit integer null check (usage_limit is null or usage_limit > 0),
  starts_at timestamptz null,
  ends_at timestamptz null,
  is_active boolean not null default false,
  is_published boolean not null default false,
  terms text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promo_codes_code_format check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,40}$'),
  constraint promo_codes_percentage_range check (discount_type <> 'percentage' or discount_value <= 100),
  constraint promo_codes_valid_dates check (starts_at is null or ends_at is null or starts_at <= ends_at)
);

alter table public.promo_codes enable row level security;
drop policy if exists "public reads current promo codes" on public.promo_codes;
create policy "public reads current promo codes" on public.promo_codes
  for select to anon, authenticated
  using (
    is_published = true and is_active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  );
drop policy if exists "MOON staff manage promo codes" on public.promo_codes;
create policy "MOON staff manage promo codes" on public.promo_codes
  for all to authenticated
  using (private.moon_can_edit())
  with check (private.moon_can_edit());
grant select on public.promo_codes to anon, authenticated;
grant select, insert, update, delete on public.promo_codes to authenticated;

-- Public brand/menu images are readable by visitors, but uploads and mutations
-- require a signed-in MOON staff profile with an editor-or-higher role.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'moon-media',
  'moon-media',
  true,
  8388608,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "MOON public media read" on storage.objects;
create policy "MOON public media read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'moon-media');
drop policy if exists "MOON staff upload media" on storage.objects;
create policy "MOON staff upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'moon-media' and private.moon_can_edit());
drop policy if exists "MOON staff replace media" on storage.objects;
create policy "MOON staff replace media" on storage.objects
  for update to authenticated
  using (bucket_id = 'moon-media' and private.moon_can_edit())
  with check (bucket_id = 'moon-media' and private.moon_can_edit());
drop policy if exists "MOON staff delete media" on storage.objects;
create policy "MOON staff delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'moon-media' and private.moon_can_edit());

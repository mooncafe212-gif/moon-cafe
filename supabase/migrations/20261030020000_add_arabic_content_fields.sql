alter table public.menu_items
  add column if not exists name_ar text,
  add column if not exists description_ar text;

alter table public.menu_categories
  add column if not exists name_ar text,
  add column if not exists description_ar text;

alter table public.offers
  add column if not exists title_ar text,
  add column if not exists description_ar text,
  add column if not exists terms_ar text;

alter table public.promo_codes
  add column if not exists title_ar text,
  add column if not exists description_ar text,
  add column if not exists terms_ar text;

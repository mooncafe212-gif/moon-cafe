alter table public.tour_steps
  add column if not exists title_ar text,
  add column if not exists body_ar text;

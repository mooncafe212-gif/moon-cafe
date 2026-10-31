-- Refine MOON review visibility policies and add tour spotlight targets / FK index.

alter table public.tour_steps
  add column if not exists target_selector text not null default '';

drop policy if exists "MOON public reads approved reviews" on public.customer_reviews;
create policy "MOON public reads approved reviews"
  on public.customer_reviews
  for select to anon
  using (status = 'approved');

create index if not exists idx_site_analytics_menu_item_id
  on public.site_analytics_events(menu_item_id);

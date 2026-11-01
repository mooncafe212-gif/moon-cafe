-- Product view events are historical records. Keep them when a menu item is
-- removed by allowing the existing ON DELETE SET NULL foreign key to work.
-- New product_view inserts still require menu_item_id through the existing
-- site_analytics_events RLS insert policy.
alter table public.site_analytics_events
  drop constraint if exists site_analytics_product_event_item;

create index if not exists idx_audit_logs_actor_id on public.audit_logs (actor_id);
create index if not exists idx_menu_items_category_id on public.menu_items (category_id);
create index if not exists idx_menu_variants_menu_item_id on public.menu_variants (menu_item_id);
create index if not exists idx_offer_items_menu_item_id on public.offer_items (menu_item_id);
create index if not exists idx_promo_codes_offer_id on public.promo_codes (offer_id);
create index if not exists idx_site_settings_drafts_updated_by on public.site_settings_drafts (updated_by);

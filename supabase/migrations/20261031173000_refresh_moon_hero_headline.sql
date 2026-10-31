-- Update only the original starter headline; preserve any owner-authored custom copy.
update public.site_settings_public
set config = jsonb_set(
  coalesce(config,'{}'::jsonb),
  '{heroTitle}',
  to_jsonb('Make time for something good.'::text),
  true
), updated_at = now()
where id='main'
  and config->>'heroTitle' = 'A little slower. A little better.';

update public.site_settings_drafts
set config = jsonb_set(
  coalesce(config,'{}'::jsonb),
  '{heroTitle}',
  to_jsonb('Make time for something good.'::text),
  true
), updated_at = now()
where id='main'
  and config->>'heroTitle' = 'A little slower. A little better.';

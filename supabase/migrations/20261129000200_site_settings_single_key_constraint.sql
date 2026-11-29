-- site_settings.key had two identical unique constraints (site_settings_key_key and
-- site_settings_key_unique). Keep the default-named one; upserts on "key" still work.

alter table public.site_settings drop constraint if exists site_settings_key_unique;

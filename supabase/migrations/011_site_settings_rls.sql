-- Enable RLS on site_settings and add policies matching the banners table pattern.
-- Fixes 403 errors on INSERT (e.g. saving stats_bar for the first time) that occur
-- when RLS is enabled on a project's site_settings table with no policies defined.

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Site settings are public" ON public.site_settings;
CREATE POLICY "Site settings are public" ON public.site_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert site settings" ON public.site_settings;
CREATE POLICY "Authenticated users can insert site settings" ON public.site_settings
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update site settings" ON public.site_settings;
CREATE POLICY "Authenticated users can update site settings" ON public.site_settings
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete site settings" ON public.site_settings;
CREATE POLICY "Authenticated users can delete site settings" ON public.site_settings
  FOR DELETE USING (auth.role() = 'authenticated');

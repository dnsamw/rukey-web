-- Careers hero: drop the "one of Victoria's most respected" claim (the owner asked for these
-- superlatives to go from the site, REQ-05). Only replaces the original default text, so an
-- edit made in admin → Careers Page is kept.

update public.site_settings
set value = jsonb_set(
      value,
      '{hero,description}',
      to_jsonb('Join a locally owned Melbourne cleaning team. Steady work, a supportive crew and full training from day one.'::text)
    ),
    updated_at = now()
where key = 'careers_page'
  and value->'hero'->>'description' =
      'Build a rewarding career with one of Victoria''s most respected facility services companies. We invest in our people.';

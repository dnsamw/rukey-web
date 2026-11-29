-- Banner colour styles. The banners were seeded with a template palette (#1E3A5F slate blue,
-- #F97316 orange) that matches nothing else on the site. Each banner now has a colour mode:
--   theme      site colours from Site Settings (navy card, teal badge and button)
--   highlight  stand-out look for offers (deep teal gradient, white badge and button)
--   custom     the banner's own background/text/accent colours (the old behaviour)
-- Edited in admin → Banners & Adverts → Colour Style.

alter table public.banners
  add column if not exists color_mode text not null default 'theme';

alter table public.banners drop constraint if exists banners_color_mode_check;
alter table public.banners add constraint banners_color_mode_check
  check (color_mode in ('theme', 'highlight', 'custom'));

comment on column public.banners.color_mode is
  'theme = site colours, highlight = offer look, custom = background_color/text_color/accent_color';

-- Banners someone gave their own colours keep them.
update public.banners
set color_mode = 'custom'
where not (upper(background_color) = '#1E3A5F' and upper(accent_color) = '#F97316');

-- Offers stand out: the sidebar offers, and any banner whose title is a "NN% off" deal.
update public.banners
set color_mode = 'highlight', updated_at = now()
where upper(background_color) = '#1E3A5F' and upper(accent_color) = '#F97316'
  and (placement in ('service_detail_sidebar', 'services_sidebar') or title ~* '[0-9]+%\s*off');

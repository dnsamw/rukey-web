-- Offer banner on the Services page (owner's request after the 29 Nov 2026 review call):
-- visitors sent to /services from Google Ads should see the current offer.
-- New placement "services_sidebar": right-hand column on desktop, above the service cards on
-- smaller screens. Edited in admin → Banners & Adverts.

alter table public.banners drop constraint if exists valid_placement;
alter table public.banners add constraint valid_placement check (placement = any (array[
  'hero_right', 'home_after_services', 'home_after_about', 'home_before_contact',
  'about_after_story', 'services_after_grid', 'services_sidebar', 'careers_after_roles',
  'contact_after_form', 'service_detail_after_content', 'service_detail_sidebar'
]));

-- Start from the offer already shown on the service pages, so both say the same thing.
insert into public.banners
  (placement, is_enabled, badge, title, description, cta_label, cta_href,
   background_color, text_color, accent_color)
select 'services_sidebar', true, badge, title, description, cta_label, cta_href,
       background_color, text_color, accent_color
from public.banners
where placement = 'service_detail_sidebar'
on conflict (placement) do nothing;

-- Fallback when the service page offer doesn't exist.
insert into public.banners
  (placement, is_enabled, badge, title, description, cta_label, cta_href,
   background_color, text_color, accent_color)
values
  ('services_sidebar', true, 'Offer', '25% Off Your First Month!',
   'Switch to Rukey and get 25% of your first month back as a voucher for a deep clean, carpet clean or window clean.',
   'Get a Free Quote', '/get-a-quote', '#1E3A5F', '#FFFFFF', '#F97316')
on conflict (placement) do nothing;

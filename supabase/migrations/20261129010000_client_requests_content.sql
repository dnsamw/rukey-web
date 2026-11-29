-- Owner's website update requests of 2026-11-28 (docs/requirements/owners-requiest).
-- Schema: services.faqs, and a banner placement for the service page sidebar.
-- Content: FAQs on every service page, the aged care icon, the sidebar offer banner, two banner
-- links, and the ABN and labour hire licence as separate settings.
-- Content rows are only changed where they still hold the value being replaced, so edits the
-- owner makes in admin before this runs are kept.

-- ─── Service FAQs ────────────────────────────────────────────────────────────

alter table public.services
  add column if not exists faqs jsonb not null default '[]'::jsonb;

alter table public.services
  drop constraint if exists services_faqs_is_array,
  add constraint services_faqs_is_array check (jsonb_typeof(faqs) = 'array');

comment on column public.services.faqs is
  'FAQ list shown at the bottom of the service page: [{"question": "...", "answer": "..."}]';

-- The owner's office cleaning FAQs, worded for each service. The contract, licence and areas
-- answers are the same on every page.
with wording (slug, cost_question, every, your_site) as (
  values
    ('office-cleaning-in-melbourne',         'How much does office cleaning cost?',            'Every office is different',   'your office'),
    ('schools-childcare-education-cleaning', 'How much does school and childcare cleaning cost?', 'Every centre and school is different', 'your centre'),
    ('medical-healthcare-cleaning',          'How much does medical centre cleaning cost?',    'Every clinic is different',   'your clinic'),
    ('gym',                                  'How much does gym cleaning cost?',               'Every gym is different',      'your gym'),
    ('council',                              'How much does council building cleaning cost?',  'Every building is different', 'your buildings'),
    ('retail',                               'How much does retail cleaning cost?',            'Every store is different',    'your store'),
    ('aged-care-retirement-villages',        'How much does aged care cleaning cost?',         'Every village and facility is different', 'your site'),
    ('apartment-strata-common-areas',        'How much does common area cleaning cost?',       'Every building is different', 'your building')
)
update public.services s
set faqs = jsonb_build_array(
  jsonb_build_object(
    'question', w.cost_question,
    'answer', w.every || ', so we quote a fixed price after a free walk-through. There are no hidden extras.'),
  jsonb_build_object(
    'question', 'Do I have to sign a contract?',
    'answer', 'No. There''s no lock-in contract. We earn your business every visit.'),
  jsonb_build_object(
    'question', 'Will we have the same cleaners?',
    'answer', 'Yes. You''ll have the same team every visit, so they get to know ' || w.your_site || '.'),
  jsonb_build_object(
    'question', 'What if something''s missed?',
    'answer', 'Call the owner directly, and it''s fixed on the next visit.'),
  jsonb_build_object(
    'question', 'Is Rukey licensed?',
    'answer', 'Yes. Rukey holds a Victorian labour hire licence (VICLHL11722), issued by the Labour Hire Authority. Cleaning is one of the industries where Victorian businesses must use a licensed provider, and using an unlicensed one can mean penalties for the business that hires them. You can check our licence on the Labour Hire Authority''s public register.'),
  jsonb_build_object(
    'question', 'What areas do you cover?',
    'answer', 'We cover all of Melbourne''s South East and East, plus the CBD and inner suburbs. That includes:

Casey: Berwick, Botanic Ridge, Clyde, Clyde North, Cranbourne, Cranbourne East, Cranbourne North, Cranbourne South, Cranbourne West, Devon Meadows, Doveton, Endeavour Hills, Hallam, Hampton Park, Lynbrook, Lyndhurst, Narre Warren, Narre Warren North, Narre Warren South
Cardinia: Beaconsfield, Officer, Pakenham
Greater Dandenong: Dandenong, Dandenong North, Dandenong South, Keysborough, Noble Park, Springvale, Springvale South
Frankston: Carrum Downs, Frankston, Langwarrin, Seaford, Skye
Kingston: Aspendale, Braeside, Chelsea, Cheltenham, Dingley Village, Mentone, Moorabbin, Mordialloc, Parkdale
Monash: Chadstone, Clayton, Glen Waverley, Mount Waverley, Mulgrave, Oakleigh, Wheelers Hill
Knox: Bayswater, Boronia, Ferntree Gully, Knoxfield, Rowville, Scoresby, Wantirna
Whitehorse: Blackburn, Box Hill, Burwood, Forest Hill, Mitcham, Nunawading, Vermont
Maroondah: Croydon, Heathmont, Ringwood
Manningham: Bulleen, Doncaster, Templestowe
CBD & Inner City: Melbourne CBD, Docklands, Southbank, St Kilda Road, Richmond, South Yarra

Don''t see your suburb? Call 1300 308 158, and we''ll confirm straight away.')
)
from wording w
where s.slug = w.slug
  and s.faqs = '[]'::jsonb;

-- Aged care showed a factory icon.
update public.services
set icon_name = 'HeartHandshake'
where slug = 'aged-care-retirement-villages' and icon_name = 'Factory';

-- ─── Banners ─────────────────────────────────────────────────────────────────

alter table public.banners drop constraint if exists valid_placement;
alter table public.banners add constraint valid_placement check (placement = any (array[
  'hero_right', 'home_after_services', 'home_after_about', 'home_before_contact',
  'about_after_story', 'services_after_grid', 'careers_after_roles', 'contact_after_form',
  'service_detail_after_content', 'service_detail_sidebar'
]));

-- The first-month offer under the quote card on every service page.
insert into public.banners
  (placement, is_enabled, badge, title, description, cta_label, cta_href, background_color, text_color, accent_color)
values
  ('service_detail_sidebar', true, 'Offer', '25% Off Your First Month!',
   'Switch to Rukey and get 25% of your first month back as a voucher for a deep clean, carpet clean or window clean.',
   'Get a Free Quote', '/get-a-quote', '#1E3A5F', '#FFFFFF', '#F97316')
on conflict (placement) do nothing;

-- The contact page banner called the old number.
update public.banners
set cta_href = 'tel:1300308158', updated_at = now()
where placement = 'contact_after_form' and cta_href = 'tel:1300565576';

-- About page "Partner With a Team That Delivers": the Contact Us button went to /services.
update public.banners
set cta_href = '/get-a-quote', title = trim(title), updated_at = now()
where placement = 'about_after_story' and cta_href = '/services';

-- ─── Site settings ───────────────────────────────────────────────────────────

-- "abn" held the ABN and the licence in one string; the licence gets its own field. The company
-- name lost its trailing space, which showed as "Facility Services ." in the footer.
update public.site_settings
set value = value
      || jsonb_build_object('abn', '71 695 507 049', 'licence', 'VICLHL11722')
      || jsonb_build_object('company_name', trim(value->>'company_name')),
    updated_at = now()
where key = 'general'
  and value->>'abn' = '71 695 507 049  Labour Hire Licence: VICLHL11722';

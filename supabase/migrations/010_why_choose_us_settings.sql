-- Seed why_choose_us config row so the admin UPDATE path always hits.
INSERT INTO public.site_settings (key, value, created_at, updated_at)
VALUES (
  'why_choose_us',
  jsonb_build_object(
    'eyebrow', 'Why Us',
    'title', 'The Rukey Difference',
    'image_url', 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=900&q=80',
    'reasons', jsonb_build_array(
      jsonb_build_object('icon', 'Clock',         'title', 'Flexible Scheduling',  'description', 'We work around your hours — early mornings, evenings, weekends and public holidays.'),
      jsonb_build_object('icon', 'Leaf',          'title', 'Eco-Friendly Products','description', 'We use environmentally responsible, non-toxic cleaning products safe for people and the planet.'),
      jsonb_build_object('icon', 'Users',         'title', 'Trained & Vetted Staff','description', 'All our cleaners are police-checked, fully trained, and covered by comprehensive insurance.'),
      jsonb_build_object('icon', 'Headphones',    'title', 'Dedicated Support',    'description', 'A dedicated account manager for every client — reachable whenever you need us.'),
      jsonb_build_object('icon', 'ClipboardCheck','title', 'Quality Audits',       'description', 'Regular on-site quality checks ensure our standards never slip, every single visit.'),
      jsonb_build_object('icon', 'Star',          'title', 'Tailored Programs',    'description', 'No cookie-cutter contracts — every cleaning program is built around your specific needs.')
    ),
    'testimonial', jsonb_build_object(
      'quote',           'Rukey transformed our office — the team is reliable, thorough and an absolute pleasure to work with.',
      'author_name',     'Sarah J.',
      'author_role',     'Operations Manager, Melbourne',
      'author_initials', 'SJ'
    )
  ),
  NOW(),
  NOW()
)
ON CONFLICT (key) DO NOTHING;

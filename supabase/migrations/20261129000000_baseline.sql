-- Baseline: the production schema on 2026-11-29, after legacy migration 012.
--
-- Taken with pg_dump --schema=public --schema-only from project vdoixgjyzhloezcxxejd, plus the
-- media bucket and its storage policies. It replaces the legacy migrations 001-012 (kept in
-- supabase/migrations_legacy/ for history), which never matched the live database.
--
-- Production and DEV already have all of this, so it is marked as applied there with
--   supabase migration repair --status applied 20261129000000
-- and never runs against them. On a new, empty Supabase project it builds the full schema.

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

COMMENT ON FUNCTION public.is_admin() IS 'True when the caller''s JWT has app_metadata.role = admin. Used by RLS policies.';

CREATE TABLE public.banners (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    placement text NOT NULL,
    is_enabled boolean DEFAULT false NOT NULL,
    badge text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    cta_label text NOT NULL,
    cta_href text NOT NULL,
    background_color text NOT NULL,
    text_color text NOT NULL,
    accent_color text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT valid_placement CHECK ((placement = ANY (ARRAY['hero_right'::text, 'home_after_services'::text, 'home_after_about'::text, 'home_before_contact'::text, 'about_after_story'::text, 'services_after_grid'::text, 'careers_after_roles'::text, 'contact_after_form'::text, 'service_detail_after_content'::text])))
);

CREATE TABLE public.contact_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    service text,
    message text NOT NULL,
    status text DEFAULT 'new'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.hero_slides (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    subtitle text NOT NULL,
    description text NOT NULL,
    image_url text NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    banner_enabled boolean DEFAULT false,
    banner_badge text,
    banner_title text,
    banner_description text,
    banner_cta_label text,
    banner_cta_href text,
    banner_bg_color text,
    banner_text_color text,
    banner_accent_color text,
    banner_layout text DEFAULT 'text'::text,
    banner_show_badge boolean DEFAULT true,
    banner_image_url text,
    banner_image_href text,
    banner_transparent_bg boolean DEFAULT false,
    banner_drop_shadow boolean DEFAULT false
);

CREATE TABLE public.quote_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    company text,
    service text,
    facility_size text,
    frequency text,
    address text,
    message text,
    status text DEFAULT 'new'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.services (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    short_description text NOT NULL,
    full_description text DEFAULT ''::text NOT NULL,
    benefits text[] DEFAULT '{}'::text[] NOT NULL,
    includes text[] DEFAULT '{}'::text[] NOT NULL,
    image_url text NOT NULL,
    icon_name text DEFAULT 'Building2'::text NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.site_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.testimonials (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    role text NOT NULL,
    company text NOT NULL,
    quote text NOT NULL,
    rating integer DEFAULT 5 NOT NULL,
    initials text NOT NULL,
    color text DEFAULT 'bg-[#1E3A5F]'::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_placement_key UNIQUE (placement);

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hero_slides
    ADD CONSTRAINT hero_slides_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.quote_requests
    ADD CONSTRAINT quote_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_slug_key UNIQUE (slug);

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_key_key UNIQUE (key);

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_key_unique UNIQUE (key);

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.testimonials
    ADD CONSTRAINT testimonials_pkey PRIMARY KEY (id);

CREATE INDEX idx_banners_enabled ON public.banners USING btree (is_enabled);

CREATE INDEX idx_banners_placement ON public.banners USING btree (placement);

CREATE POLICY "Admins manage banners" ON public.banners TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage contact_messages" ON public.contact_messages TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage hero_slides" ON public.hero_slides TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage quote_requests" ON public.quote_requests TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage services" ON public.services TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage site_settings" ON public.site_settings TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage testimonials" ON public.testimonials TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public can read active hero_slides" ON public.hero_slides FOR SELECT TO authenticated, anon USING (is_active);

CREATE POLICY "Public can read active services" ON public.services FOR SELECT TO authenticated, anon USING (is_active);

CREATE POLICY "Public can read active testimonials" ON public.testimonials FOR SELECT TO authenticated, anon USING (is_active);

CREATE POLICY "Public can read banners" ON public.banners FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Public can read site_settings" ON public.site_settings FOR SELECT TO authenticated, anon USING (true);

ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

GRANT ALL ON FUNCTION public.is_admin() TO anon;
GRANT ALL ON FUNCTION public.is_admin() TO authenticated;
GRANT ALL ON FUNCTION public.is_admin() TO service_role;

GRANT ALL ON TABLE public.banners TO anon;
GRANT ALL ON TABLE public.banners TO authenticated;
GRANT ALL ON TABLE public.banners TO service_role;

GRANT ALL ON TABLE public.contact_messages TO anon;
GRANT ALL ON TABLE public.contact_messages TO authenticated;
GRANT ALL ON TABLE public.contact_messages TO service_role;

GRANT ALL ON TABLE public.hero_slides TO anon;
GRANT ALL ON TABLE public.hero_slides TO authenticated;
GRANT ALL ON TABLE public.hero_slides TO service_role;

GRANT ALL ON TABLE public.quote_requests TO anon;
GRANT ALL ON TABLE public.quote_requests TO authenticated;
GRANT ALL ON TABLE public.quote_requests TO service_role;

GRANT ALL ON TABLE public.services TO anon;
GRANT ALL ON TABLE public.services TO authenticated;
GRANT ALL ON TABLE public.services TO service_role;

GRANT ALL ON TABLE public.site_settings TO anon;
GRANT ALL ON TABLE public.site_settings TO authenticated;
GRANT ALL ON TABLE public.site_settings TO service_role;

GRANT ALL ON TABLE public.testimonials TO anon;
GRANT ALL ON TABLE public.testimonials TO authenticated;
GRANT ALL ON TABLE public.testimonials TO service_role;

-- Storage: public media bucket (2 MB images and documents); only admins write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 2097152,
  array['application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do nothing;

create policy "Public can view media" on storage.objects
  for select to public using (bucket_id = 'media');

create policy "Admins manage media" on storage.objects
  for all to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

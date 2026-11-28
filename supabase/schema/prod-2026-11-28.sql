-- Snapshot of the production public schema (project vdoixgjyzhloezcxxejd), taken 2026-11-28
-- with pg_dump 18 --schema=public --schema-only, BEFORE migration 012. Reference only: it is
-- not a migration. The numbered migrations do not match this; reconcile them against it.

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: banners; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: hero_slides; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: quote_requests; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: site_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: testimonials; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: banners banners_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (id);


--
-- Name: banners banners_placement_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_placement_key UNIQUE (placement);


--
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (id);


--
-- Name: hero_slides hero_slides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hero_slides
    ADD CONSTRAINT hero_slides_pkey PRIMARY KEY (id);


--
-- Name: quote_requests quote_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_requests
    ADD CONSTRAINT quote_requests_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: services services_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_slug_key UNIQUE (slug);


--
-- Name: site_settings site_settings_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_key_key UNIQUE (key);


--
-- Name: site_settings site_settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_key_unique UNIQUE (key);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: testimonials testimonials_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.testimonials
    ADD CONSTRAINT testimonials_pkey PRIMARY KEY (id);


--
-- Name: idx_banners_enabled; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_banners_enabled ON public.banners USING btree (is_enabled);


--
-- Name: idx_banners_placement; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_banners_placement ON public.banners USING btree (placement);


--
-- Name: contact_messages Anyone can insert contact messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);


--
-- Name: quote_requests Anyone can insert quote requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert quote requests" ON public.quote_requests FOR INSERT WITH CHECK (true);


--
-- Name: banners Authenticated users can delete banners; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can delete banners" ON public.banners FOR DELETE USING ((auth.role() = 'authenticated'::text));


--
-- Name: hero_slides Authenticated users can delete hero slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can delete hero slides" ON public.hero_slides FOR DELETE TO authenticated USING (true);


--
-- Name: services Authenticated users can delete services; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can delete services" ON public.services FOR DELETE TO authenticated USING (true);


--
-- Name: site_settings Authenticated users can delete site settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can delete site settings" ON public.site_settings FOR DELETE USING ((auth.role() = 'authenticated'::text));


--
-- Name: testimonials Authenticated users can delete testimonials; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can delete testimonials" ON public.testimonials FOR DELETE TO authenticated USING (true);


--
-- Name: banners Authenticated users can insert banners; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert banners" ON public.banners FOR INSERT WITH CHECK ((auth.role() = 'authenticated'::text));


--
-- Name: hero_slides Authenticated users can insert hero slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert hero slides" ON public.hero_slides FOR INSERT TO authenticated WITH CHECK (true);


--
-- Name: services Authenticated users can insert services; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert services" ON public.services FOR INSERT TO authenticated WITH CHECK (true);


--
-- Name: site_settings Authenticated users can insert site settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert site settings" ON public.site_settings FOR INSERT WITH CHECK ((auth.role() = 'authenticated'::text));


--
-- Name: testimonials Authenticated users can insert testimonials; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert testimonials" ON public.testimonials FOR INSERT TO authenticated WITH CHECK (true);


--
-- Name: hero_slides Authenticated users can read all hero slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read all hero slides" ON public.hero_slides FOR SELECT TO authenticated USING (true);


--
-- Name: services Authenticated users can read all services; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read all services" ON public.services FOR SELECT TO authenticated USING (true);


--
-- Name: testimonials Authenticated users can read all testimonials; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read all testimonials" ON public.testimonials FOR SELECT TO authenticated USING (true);


--
-- Name: contact_messages Authenticated users can read contact messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read contact messages" ON public.contact_messages FOR SELECT TO authenticated USING (true);


--
-- Name: quote_requests Authenticated users can read quote requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read quote requests" ON public.quote_requests FOR SELECT TO authenticated USING (true);


--
-- Name: banners Authenticated users can update banners; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update banners" ON public.banners FOR UPDATE USING ((auth.role() = 'authenticated'::text));


--
-- Name: contact_messages Authenticated users can update contact messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update contact messages" ON public.contact_messages FOR UPDATE TO authenticated USING (true);


--
-- Name: hero_slides Authenticated users can update hero slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update hero slides" ON public.hero_slides FOR UPDATE TO authenticated USING (true);


--
-- Name: quote_requests Authenticated users can update quote requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update quote requests" ON public.quote_requests FOR UPDATE TO authenticated USING (true);


--
-- Name: services Authenticated users can update services; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update services" ON public.services FOR UPDATE TO authenticated USING (true);


--
-- Name: site_settings Authenticated users can update site settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update site settings" ON public.site_settings FOR UPDATE USING ((auth.role() = 'authenticated'::text));


--
-- Name: testimonials Authenticated users can update testimonials; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can update testimonials" ON public.testimonials FOR UPDATE TO authenticated USING (true);


--
-- Name: banners Banners are public; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Banners are public" ON public.banners FOR SELECT USING (true);


--
-- Name: services Public can read active services; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public can read active services" ON public.services FOR SELECT USING ((is_active = true));


--
-- Name: hero_slides Public can read active slides; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public can read active slides" ON public.hero_slides FOR SELECT USING ((is_active = true));


--
-- Name: testimonials Public can read active testimonials; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public can read active testimonials" ON public.testimonials FOR SELECT USING ((is_active = true));


--
-- Name: site_settings Public can read site settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public can read site settings" ON public.site_settings FOR SELECT USING (true);


--
-- Name: site_settings Site settings are public; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Site settings are public" ON public.site_settings FOR SELECT USING (true);


--
-- Name: banners; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

--
-- Name: hero_slides; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

--
-- Name: quote_requests; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

--
-- Name: services; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

--
-- Name: site_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: testimonials; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: TABLE banners; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.banners TO anon;
GRANT ALL ON TABLE public.banners TO authenticated;
GRANT ALL ON TABLE public.banners TO service_role;


--
-- Name: TABLE contact_messages; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.contact_messages TO anon;
GRANT ALL ON TABLE public.contact_messages TO authenticated;
GRANT ALL ON TABLE public.contact_messages TO service_role;


--
-- Name: TABLE hero_slides; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.hero_slides TO anon;
GRANT ALL ON TABLE public.hero_slides TO authenticated;
GRANT ALL ON TABLE public.hero_slides TO service_role;


--
-- Name: TABLE quote_requests; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.quote_requests TO anon;
GRANT ALL ON TABLE public.quote_requests TO authenticated;
GRANT ALL ON TABLE public.quote_requests TO service_role;


--
-- Name: TABLE services; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.services TO anon;
GRANT ALL ON TABLE public.services TO authenticated;
GRANT ALL ON TABLE public.services TO service_role;


--
-- Name: TABLE site_settings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.site_settings TO anon;
GRANT ALL ON TABLE public.site_settings TO authenticated;
GRANT ALL ON TABLE public.site_settings TO service_role;


--
-- Name: TABLE testimonials; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.testimonials TO anon;
GRANT ALL ON TABLE public.testimonials TO authenticated;
GRANT ALL ON TABLE public.testimonials TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--



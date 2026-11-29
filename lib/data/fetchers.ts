import { createClient } from "@/lib/supabase/server";
import type { HeroSlide } from "@/types/hero";
import type { Service } from "@/types/service";
import { DEFAULT_SITE_BANNERS, type SiteBanner } from "@/types/banner";
import { normalizeSiteBanners } from "@/lib/utils/banners";
import {
  defaultAboutPageConfig,
  defaultCareersPageConfig,
  defaultContactPageConfig,
  defaultStatsBarConfig,
  defaultWhyChooseUsConfig,
  defaultQuoteBannerConfig,
  defaultVisionMissionValuesConfig,
  type AboutPageConfig,
  type CareersPageConfig,
  type ContactPageConfig,
  type StatsBarConfig,
  type WhyChooseUsConfig,
  type QuoteBannerConfig,
  type VisionMissionValuesConfig,
} from "@/types/page-config";

export type SiteSettingsData = {
  general: {
    company_name: string
    tagline: string
    phone: string
    email: string
    abn: string
    licence?: string // Victorian labour hire licence number, e.g. VICLHL11722
  }
  addresses: { area: string; address: string }[]
  social: {
    facebook: string
    instagram: string
    linkedin: string
  }
  theme: {
    primary: string
    primary_dark: string
    secondary: string
    secondary_dark: string
  }
}

export type JobPosting = {
  id: string
  title: string
  description: string
  location: string
  employment_type: string | null
  salary_min: number | null
  salary_max: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("hero_slides")
    .select("*")
    .eq("is_active", true)
    .order("order", { ascending: true });

  if (error) {
    console.error("getHeroSlides:", error);
    return [];
  }
  return data ?? [];
}

export async function getServices(): Promise<Service[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("order", { ascending: true });

  if (error) {
    console.error("getServices:", error);
    return [];
  }
  return (data ?? []).map(withServiceDefaults);
}

// Rows from before the faqs column existed have none.
function withServiceDefaults(row: Service): Service {
  return { ...row, faqs: Array.isArray(row.faqs) ? row.faqs : [] };
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("getServiceBySlug:", error);
    return null;
  }
  return data ? withServiceDefaults(data) : null;
}

export async function getTestimonials() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_active", true)
    .order("order", { ascending: true });

  if (error) {
    console.error("getTestimonials:", error);
    return [];
  }
  return data ?? [];
}

// Shown only if Supabase cannot be reached. Keep in step with the live site_settings rows
// (general, addresses, social, theme); last matched to production on 2026-11-29.
const defaultSettings: SiteSettingsData = {
  general: {
    company_name: "RUKEY Cleaning And Facility Services",
    tagline: "Commercial Cleaning Across Melbourne's South East, East & CBD",
    phone: "1300308158",
    email: "hello@rukeycleaning.com.au",
    abn: "71 695 507 049",
    licence: "VICLHL11722",
  },
  addresses: [
    { area: "Melbourne", address: "Ground Floor 470 St Kilda Rd Melbourne Vic 3004" },
  ],
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
  },
  theme: {
    primary: "#00ABC2",
    primary_dark: "#00B9D1",
    secondary: "#0C1E27",
    secondary_dark: "#225067",
  },
};

export async function getSiteSettings(): Promise<SiteSettingsData> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("site_settings").select("*");
    if (error || !data) return defaultSettings;

    const map = Object.fromEntries(data.map((row) => [row.key, row.value]));

    return {
      general: map.general
        ? { ...map.general, company_name: String(map.general.company_name ?? "").trim() }
        : defaultSettings.general,
      addresses: map.addresses ?? defaultSettings.addresses,
      social: map.social ?? defaultSettings.social,
      theme: map.theme ?? defaultSettings.theme,
    };
  } catch {
    return defaultSettings;
  }
}

export async function getBanners(): Promise<SiteBanner[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .order("placement", { ascending: true });

    if (error || !data) return DEFAULT_SITE_BANNERS;

    return normalizeSiteBanners(data);
  } catch {
    return DEFAULT_SITE_BANNERS;
  }
}

function mergeSectionFlags(
  defaults: Record<string, boolean>,
  source?: Record<string, boolean>,
) {
  return {
    ...defaults,
    ...(source ?? {}),
  }
}

export async function getAboutPageConfig(): Promise<AboutPageConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "about_page")
      .maybeSingle();

    if (error) { console.error('[getAboutPageConfig]', error.message); return defaultAboutPageConfig; }
    if (!data?.value) return defaultAboutPageConfig;

    const value = data.value as Partial<AboutPageConfig>;

    return {
      ...defaultAboutPageConfig,
      ...value,
      sections: mergeSectionFlags(defaultAboutPageConfig.sections, value.sections),
      hero: { ...defaultAboutPageConfig.hero, ...(value.hero ?? {}) },
      story: {
        ...defaultAboutPageConfig.story,
        ...(value.story ?? {}),
        badges: value.story?.badges ?? defaultAboutPageConfig.story.badges,
      },
      timeline: {
        ...defaultAboutPageConfig.timeline,
        ...(value.timeline ?? {}),
        items: value.timeline?.items ?? defaultAboutPageConfig.timeline.items,
      },
      team: {
        ...defaultAboutPageConfig.team,
        ...(value.team ?? {}),
        members: value.team?.members ?? defaultAboutPageConfig.team.members,
      },
    };
  } catch {
    return defaultAboutPageConfig;
  }
}

export async function getContactPageConfig(): Promise<ContactPageConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "contact_page")
      .maybeSingle();

    if (error || !data?.value) return defaultContactPageConfig;

    const value = data.value as Partial<ContactPageConfig>;

    return {
      ...defaultContactPageConfig,
      ...value,
      sections: mergeSectionFlags(defaultContactPageConfig.sections, value.sections),
      hero: { ...defaultContactPageConfig.hero, ...(value.hero ?? {}) },
      contact: {
        ...defaultContactPageConfig.contact,
        ...(value.contact ?? {}),
        service_options:
          value.contact?.service_options ?? defaultContactPageConfig.contact.service_options,
      },
      map: { ...defaultContactPageConfig.map, ...(value.map ?? {}) },
      offices: value.offices ?? defaultContactPageConfig.offices,
      business_hours: value.business_hours ?? defaultContactPageConfig.business_hours,
    };
  } catch {
    return defaultContactPageConfig;
  }
}

export async function getCareersPageConfig(): Promise<CareersPageConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "careers_page")
      .maybeSingle();

    if (error || !data?.value) return defaultCareersPageConfig;

    const value = data.value as Partial<CareersPageConfig>;

    return {
      ...defaultCareersPageConfig,
      ...value,
      sections: mergeSectionFlags(defaultCareersPageConfig.sections, value.sections),
      hero: { ...defaultCareersPageConfig.hero, ...(value.hero ?? {}) },
      perks: {
        ...defaultCareersPageConfig.perks,
        ...(value.perks ?? {}),
        items: value.perks?.items ?? defaultCareersPageConfig.perks.items,
      },
      jobs: { ...defaultCareersPageConfig.jobs, ...(value.jobs ?? {}) },
      fallback: {
        ...defaultCareersPageConfig.fallback,
        ...(value.fallback ?? {}),
      },
    };
  } catch {
    return defaultCareersPageConfig;
  }
}

export async function getWhyChooseUsConfig(): Promise<WhyChooseUsConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "why_choose_us")
      .maybeSingle();

    if (error || !data?.value) return defaultWhyChooseUsConfig;

    const value = data.value as Partial<WhyChooseUsConfig>;
    return {
      ...defaultWhyChooseUsConfig,
      ...value,
      reasons: value.reasons ?? defaultWhyChooseUsConfig.reasons,
      testimonial: {
        ...defaultWhyChooseUsConfig.testimonial,
        ...(value.testimonial ?? {}),
      },
    };
  } catch {
    return defaultWhyChooseUsConfig;
  }
}

export async function getJobPostings(activeOnly = true): Promise<JobPosting[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("job_postings")
      .select("*")
      .order("created_at", { ascending: false });

    if (activeOnly) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error || !data) return [];

    return data;
  } catch {
    return [];
  }
}

export async function getStatsBarConfig(): Promise<StatsBarConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "stats_bar")
      .maybeSingle();

    if (error || !data?.value) return defaultStatsBarConfig;

    const value = data.value as Partial<StatsBarConfig>;
    return {
      is_enabled: value.is_enabled ?? defaultStatsBarConfig.is_enabled,
      stats: value.stats ?? defaultStatsBarConfig.stats,
    };
  } catch {
    return defaultStatsBarConfig;
  }
}

// One site_settings value merged over its defaults (top-level keys only).
async function getSettingWithDefaults<T extends object>(key: string, defaults: T): Promise<T> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error || !data?.value) return defaults;
    return { ...defaults, ...(data.value as Partial<T>) };
  } catch {
    return defaults;
  }
}

export function getQuoteBannerConfig(): Promise<QuoteBannerConfig> {
  return getSettingWithDefaults("quote_banner", defaultQuoteBannerConfig);
}

export function getVisionMissionValuesConfig(): Promise<VisionMissionValuesConfig> {
  return getSettingWithDefaults("vision_mission_values", defaultVisionMissionValuesConfig);
}

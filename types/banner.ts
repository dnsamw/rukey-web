export const BANNER_PLACEMENTS = [
//   "hero_right",
  "home_after_services",
  "home_after_about",
  "home_before_contact",
  "about_after_story",
  "services_after_grid",
  "services_sidebar",
  "careers_after_roles",
  "contact_after_form",
  "service_detail_after_content",
  "service_detail_sidebar",
] as const;

export type BannerPlacement = (typeof BANNER_PLACEMENTS)[number];

// "theme": site colours from Site Settings. "highlight": stand-out look for offers.
// "custom": the banner's own background/text/accent colours.
export const BANNER_COLOR_MODES = ["theme", "highlight", "custom"] as const;
export type BannerColorMode = (typeof BANNER_COLOR_MODES)[number];

export type SiteBanner = {
  id: string;
  placement: BannerPlacement;
  is_enabled: boolean;
  color_mode?: BannerColorMode;
  badge: string;
  title: string;
  description: string;
  cta_label: string;
  cta_href: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  // Extended fields used by hero slide banners
  layout?: 'text' | 'image_link' | 'image_cta';
  show_badge?: boolean;
  image_url?: string;
  image_href?: string;
  transparent_bg?: boolean;
  drop_shadow?: boolean;
};

export const DEFAULT_SITE_BANNERS: SiteBanner[] = [
//   {
//     id: "hero_offer",
//     placement: "hero_right",
//     is_enabled: false,
//     badge: "Limited Offer",
//     title: "End of Financial Year Offer",
//     description: "Book before June 30 and get a free deep-clean add-on for your first month.",
//     cta_label: "Claim Offer",
//     cta_href: "/get-a-quote",
//     background_color: "#1E3A5F",
//     text_color: "#FFFFFF",
//     accent_color: "#F97316",
//   },
  {
    id: "home_services",
    placement: "home_after_services",
    is_enabled: false,
    color_mode: "theme",
    badge: "Popular",
    title: "Bundle Services & Save",
    description: "Combine office cleaning with window cleaning to unlock package pricing.",
    cta_label: "Get Bundle Quote",
    cta_href: "/get-a-quote",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "home_about",
    placement: "home_after_about",
    is_enabled: false,
    color_mode: "theme",
    badge: "Trusted Team",
    title: "Need a Site Assessment?",
    description: "Our operations manager can inspect your site and recommend a custom schedule.",
    cta_label: "Book Assessment",
    cta_href: "/contact",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "home_contact",
    placement: "home_before_contact",
    is_enabled: false,
    color_mode: "theme",
    badge: "Fast Response",
    title: "Get a Same-Day Callback",
    description: "Send your requirements and we will get back to you during business hours.",
    cta_label: "Contact Us",
    cta_href: "/contact",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "about_story",
    placement: "about_after_story",
    is_enabled: false,
    color_mode: "theme",
    badge: "Since 2012",
    title: "Partner With a Proven Team",
    description: "See how our trained staff and QA checks keep facilities spotless year-round.",
    cta_label: "Explore Services",
    cta_href: "/services",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "services_grid",
    placement: "services_after_grid",
    is_enabled: false,
    color_mode: "theme",
    badge: "Flexible Plans",
    title: "Not Sure Which Service Fits?",
    description: "Tell us your site type and we will recommend the right cleaning package.",
    cta_label: "Talk to Us",
    cta_href: "/contact",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "services_sidebar",
    placement: "services_sidebar",
    is_enabled: false,
    color_mode: "highlight",
    badge: "Offer",
    title: "25% Off Your First Month!",
    description: "Switch to Rukey and get 25% of your first month back as a voucher for a deep clean, carpet clean or window clean.",
    cta_label: "Get a Free Quote",
    cta_href: "/get-a-quote",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "careers_roles",
    placement: "careers_after_roles",
    is_enabled: false,
    color_mode: "theme",
    badge: "Hiring Now",
    title: "Know Someone Perfect for the Role?",
    description: "Refer a friend and help them build a career with Rukey.",
    cta_label: "Send Resume",
    cta_href: "mailto:hello@rukeycleaning.com.au",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "contact_form",
    placement: "contact_after_form",
    is_enabled: false,
    color_mode: "theme",
    badge: "Need Urgent Support?",
    title: "Speak to Our Team Directly",
    description: "Call us for urgent facility requirements and immediate scheduling support.",
    cta_label: "Call 1300 308 158",
    cta_href: "tel:1300308158",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "service_detail",
    placement: "service_detail_after_content",
    is_enabled: false,
    color_mode: "theme",
    badge: "Tailored Scope",
    title: "Need This Service Weekly?",
    description: "Request a custom scope and get transparent pricing for your facility.",
    cta_label: "Request Quote",
    cta_href: "/get-a-quote",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
  {
    id: "service_sidebar",
    placement: "service_detail_sidebar",
    is_enabled: false,
    color_mode: "highlight",
    badge: "Offer",
    title: "25% Off Your First Month!",
    description: "Switch to Rukey and get 25% of your first month back as a voucher for a deep clean, carpet clean or window clean.",
    cta_label: "Get a Free Quote",
    cta_href: "/get-a-quote",
    background_color: "#1E3A5F",
    text_color: "#FFFFFF",
    accent_color: "#F97316",
  },
];

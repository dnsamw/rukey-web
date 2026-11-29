import type { NextConfig } from "next";

// Baseline security headers for every response. A full Content-Security-Policy is left
// for when the Google tag is added, since it needs the tag's domains allowed.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Old service URLs (still in search results and old links) → the current pages. 301 as the
// owner asked; window and floor cleaning have no page, so they go to the services list.
const oldServiceUrls: Record<string, string> = {
  office: "/services/office-cleaning-in-melbourne",
  school: "/services/schools-childcare-education-cleaning",
  medical: "/services/medical-healthcare-cleaning",
  window: "/services",
  floor: "/services",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Render page titles and descriptions in <head> for every visitor. By default Next.js streams
  // them into the body for most browsers and for Googlebot, and SEO checkers report them missing.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async redirects() {
    return Object.entries(oldServiceUrls).map(([slug, destination]) => ({
      source: `/services/${slug}`,
      destination,
      statusCode: 301 as const,
    }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

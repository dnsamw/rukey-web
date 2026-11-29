import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import type { SiteBanner } from "@/types/banner";
import PhoneText from "@/components/public/shared/PhoneText";

type BannerLook = {
  background: string;
  text: string;
  accent: string;
  badge: CSSProperties;
  button: CSSProperties;
};

const BANNER_LOOKS: Record<string, BannerLook | null> = {
  // Same family as the navbar top bar, footer and quote banner.
  theme: {
    background: "var(--color-secondary)",
    text: "#FFFFFF",
    accent: "var(--color-primary)",
    badge: { borderColor: "var(--color-primary)", color: "var(--color-primary)" },
    button: { backgroundColor: "var(--color-primary)", color: "#FFFFFF" },
  },
  // Offers: deep teal gradient with white badge and button, so they stand out from the
  // navy sections. The gradient stays dark enough for white text.
  highlight: {
    background:
      "linear-gradient(135deg, var(--color-accent) 0%, color-mix(in srgb, var(--color-primary) 40%, var(--color-accent)) 100%)",
    text: "#FFFFFF",
    accent: "#FFFFFF",
    badge: { backgroundColor: "#FFFFFF", borderColor: "#FFFFFF", color: "var(--color-accent)" },
    button: { backgroundColor: "#FFFFFF", color: "var(--color-secondary)" },
  },
  custom: null,
};

type Props = {
  banner: SiteBanner | null;
  compact?: boolean;
  className?: string;
};

export default function ConfigurableBanner({
  banner,
  compact = false,
  className = "",
}: Props) {
  if (!banner || !banner.is_enabled) return null;

  const layout = banner.layout ?? "text";
  const transparentBg = banner.transparent_bg ?? false;
  const dropShadow = banner.drop_shadow ?? false;
  const showBadge = banner.show_badge !== false;

  // Colour mode: "theme" follows the site colours (Site Settings), "highlight" is the
  // stand-out look for offers, "custom" uses the banner's own colours. Banners without a
  // mode (hero slide banners) keep their own colours.
  const mode = banner.color_mode ?? "custom";
  const look = BANNER_LOOKS[mode] ?? null;

  const backgroundColor = transparentBg
    ? "transparent"
    : look?.background ?? (banner.background_color || "var(--color-secondary)");
  const textColor = look?.text ?? (banner.text_color || "#FFFFFF");
  const accentColor = look?.accent ?? (banner.accent_color || "var(--color-primary)");
  const badgeStyle = look?.badge ?? { borderColor: accentColor, color: accentColor };
  const buttonStyle = look?.button ?? { backgroundColor: accentColor, color: "#FFFFFF" };
  const shadowClass =
    mode === "highlight"
      ? "shadow-[0_24px_60px_-16px_rgba(0,171,194,0.55)]"
      : dropShadow
        ? "shadow-2xl shadow-black/30"
        : "shadow-xl";
  const borderClass = transparentBg ? "" : "border border-white/10";
  const paddingClass = compact ? "p-5" : "p-8 md:p-10";

  // Image-only layout: full banner is a clickable image
  if (layout === "image_link") {
    if (!banner.image_url) return null;
    const imageBlock = (
      <div className="relative w-full aspect-video">
        <Image
          src={banner.image_url}
          alt={banner.title || "Banner"}
          fill
          className="object-cover"
        />
      </div>
    );
    return banner.image_href ? (
      <Link
        href={banner.image_href}
        className={`block rounded-2xl overflow-hidden ${shadowClass} ${className}`}
      >
        {imageBlock}
      </Link>
    ) : (
      <div className={`rounded-2xl overflow-hidden ${shadowClass} ${className}`}>
        {imageBlock}
      </div>
    );
  }

  // Image + CTA layout
  if (layout === "image_cta") {
    return (
      <section
        className={`overflow-hidden rounded-2xl ${borderClass} ${shadowClass} ${className}`}
        style={{ background: backgroundColor }}
      >
        {banner.image_url ? (
          <div className="relative w-full aspect-video">
            <Image
              src={banner.image_url}
              alt={banner.title || "Banner"}
              fill
              className="object-cover"
            />
          </div>
        ) : null}
        {banner.cta_label && banner.cta_href ? (
          <div className={compact ? "p-4" : "p-6"}>
            <Link
              href={banner.cta_href}
              className="inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition-colors"
              style={buttonStyle}
            >
              {banner.cta_label}
            </Link>
          </div>
        ) : null}
      </section>
    );
  }

  // Text layout (default)
  return (
    <section
      className={`relative overflow-hidden rounded-2xl ${borderClass} ${shadowClass} ${paddingClass} ${className}`}
      style={{ background: backgroundColor, color: textColor }}
    >
      {!transparentBg && (
        <>
          <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-black/10" />
        </>
      )}
      <div className="relative">
        {showBadge && banner.badge ? (
          <span
            className="mb-4 inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest"
            style={badgeStyle}
          >
            {banner.badge}
          </span>
        ) : null}

        <h3
          className={`${compact ? "text-xl" : "text-2xl md:text-3xl"} font-black leading-tight`}
        >
          {banner.title}
        </h3>

        {banner.description ? (
          <p
            className={`${compact ? "mt-3 text-sm" : "mt-4 text-base"} max-w-2xl opacity-90`}
          >
            <PhoneText text={banner.description} />
          </p>
        ) : null}

        {banner.cta_label && banner.cta_href ? (
          <div className="mt-6">
            <Link
              href={banner.cta_href}
              className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition-colors"
              style={buttonStyle}
            >
              {banner.cta_label}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

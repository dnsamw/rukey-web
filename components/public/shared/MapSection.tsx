import { MapPin, Phone, Mail, ExternalLink, Clock } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { SiteSettingsData } from "@/lib/data/fetchers";
import { formatPhone, telHref } from "@/lib/utils/phone";
import {
  defaultContactPageConfig,
  type ContactPageConfig,
} from "@/types/page-config";

type Props = {
  settings: SiteSettingsData;
  showHeading?: boolean;
  hideLeftpanel?: boolean;
  config?: ContactPageConfig;
};

export default function MapSection({
  settings,
  showHeading = true,
  hideLeftpanel = false,
  config,
}: Props) {
  const { general } = settings;
  const pageConfig = config ?? defaultContactPageConfig;
  const offices = pageConfig.offices.filter((office) => office.is_visible);

  // Prefer explicitly selected main office, then first visible office.
  const mainOffice = offices.find((office) => office.is_main) ?? offices[0];
  if (!mainOffice) return null;

  // Google Maps search query, no API key needed. Unit prefixes such as "Ground Floor" or
  // "Level 3" are left out: Maps can misplace the pin when the query starts with them.
  const mapQuery = mainOffice.address
    .replace(/^(?:ground floor|(?:level|suite|unit|shop)\s+\w+)[\s,/-]*/i, "")
    .trim();
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed&z=15`;

  // Google Maps search URL for the "Get Directions" button
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showHeading && (
          <SectionHeading
            label={pageConfig.map.label}
            title={pageConfig.map.title}
            subtitle={pageConfig.map.subtitle}
          />
        )}

        <div className={`${hideLeftpanel ? "grid grid-cols-1 lg:grid-cols-1" : "grid grid-cols-1 lg:grid-cols-3"} gap-0 rounded-2xl overflow-hidden shadow-xl border border-gray-100`}>
          {/* ── Left info panel ── */}
          {!hideLeftpanel && <div className="bg-[var(--color-secondary)] text-white p-8 flex flex-col gap-8">
            {/* Main office */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[var(--color-primary)] rounded-xl flex items-center justify-center shrink-0">
                  <MapPin size={20} className="text-white" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium">
                    Main Office
                  </div>
                  <div className="font-bold text-white leading-tight">
                    {mainOffice.area}
                  </div>
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed pl-1">
                {mainOffice.address}
              </p>
            </div>

            {/* Other locations */}
            {offices.length > 1 && (
              <div>
                <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-3">
                  Other Locations
                </div>
                <div className="space-y-3">
                  {offices
                    .filter((office) => office !== mainOffice)
                    .map((office) => (
                    <div key={office.area} className="flex items-start gap-2.5">
                      <MapPin
                        size={13}
                        className="text-[var(--color-primary)] shrink-0 mt-0.5"
                      />
                      <div>
                        <div className="text-white text-xs font-semibold">
                          {office.area}
                        </div>
                        <div className="text-gray-400 text-xs leading-relaxed">
                          {office.address}
                        </div>
                      </div>
                    </div>
                    ))}
                </div>
              </div>
            )}

            {/* Business hours */}
            {pageConfig.sections.business_hours ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={14} className="text-[var(--color-primary)]" />
                <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                  Business Hours
                </div>
              </div>
              <div className="space-y-2">
                {pageConfig.business_hours.map(({ day, hours }) => (
                  <div
                    key={day}
                    className="flex justify-between items-center text-xs"
                  >
                    <span className="text-gray-400">{day}</span>
                    <span className="text-white font-semibold">{hours}</span>
                  </div>
                ))}
              </div>
            </div>
            ) : null}

            {/* Contact */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <a
                href={telHref(general.phone)}
                className="flex items-center gap-3 text-gray-300 hover:text-[var(--color-primary)] transition-colors text-sm group"
              >
                <div className="w-8 h-8 bg-white/10 group-hover:bg-[var(--color-primary)] rounded-lg flex items-center justify-center transition-colors shrink-0">
                  <Phone size={14} />
                </div>
                {formatPhone(general.phone)}
              </a>

              <a
                href={`mailto:${general.email}`}
                className="flex items-center gap-3 text-gray-300 hover:text-[var(--color-primary)] transition-colors text-sm group"
              >
                <div className="w-8 h-8 bg-white/10 group-hover:bg-[var(--color-primary)] rounded-lg flex items-center justify-center transition-colors shrink-0">
                  <Mail size={14} />
                </div>
                {general.email}
              </a>
            </div>

            {/* CTA */}

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[var(--color-primary)] text-white px-5 py-3 rounded-xl text-sm font-bold hover:bg-[var(--color-primary-dark)] transition-colors mt-auto"
            >
              <ExternalLink size={15} />
              Get Directions
            </a>
          </div>}

          {/* ── Right — Google Maps embed ── */}
          <div className="lg:col-span-2 min-h-[420px] relative bg-gray-100">
            {/* Subtle overlay top-left badge */}
            <div className="absolute top-4 left-4 z-10 bg-white rounded-xl px-3 py-2 shadow-md flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-gray-600">
                {general.company_name}
              </span>
            </div>

            <iframe
              src={embedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "420px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`${general.company_name} location — ${mainOffice.area}`}
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

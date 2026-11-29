"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { HONEYPOT_FIELD, HoneypotField, useFormStart } from "@/components/public/shared/BotTrap";
import { useRouter } from "next/navigation";
import type { SiteSettingsData } from "@/lib/data/fetchers";
import type { Service } from "@/types/service";
import { formatPhone, telHref } from "@/lib/utils/phone";
import {
  defaultContactPageConfig,
  type ContactPageConfig,
} from "@/types/page-config";

type Props = {
  settings: SiteSettingsData;
  config?: ContactPageConfig;
  // The "Service Required" options are the active services (admin → Services), plus "Other".
  services: Pick<Service, "name">[];
};

export default function ContactSection({ settings, config, services }: Props) {
  const pageConfig = config ?? defaultContactPageConfig;
  const { general } = settings;
  const visibleOffices = pageConfig.offices.filter((office) => office.is_visible);
  const serviceOptions = [...services.map((s) => s.name), "Other"];

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const { startedAt, markStarted } = useFormStart();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          [HONEYPOT_FIELD]: honeypot,
          started_at: startedAt.current,
        }),
      });
      const json: { ok?: boolean; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (res.ok && json.ok) {
        // The thank-you page is what Google Ads counts as a conversion.
        router.push("/thank-you");
      } else {
        setError(json.error ?? "Something went wrong. Please try again or call us directly.");
      }
    } catch {
      setError("Network error. Please try again or call us directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          label={pageConfig.contact.label}
          title={pageConfig.contact.title}
          subtitle={pageConfig.contact.subtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left — contact info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Phone */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-xl flex items-center justify-center shrink-0">
                <Phone size={20} className="text-[var(--color-primary)]" />
              </div>
              <div>
                <div className="font-bold text-[var(--color-secondary)] text-sm mb-1">
                  Phone
                </div>
                <a
                  href={telHref(general.phone)}
                  className="text-gray-500 hover:text-[var(--color-primary)] transition-colors text-sm"
                >
                  {formatPhone(general.phone)}
                </a>
              </div>
            </div>

            {/* Email */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-xl flex items-center justify-center shrink-0">
                <Mail size={20} className="text-[var(--color-primary)]" />
              </div>
              <div>
                <div className="font-bold text-[var(--color-secondary)] text-sm mb-1">
                  Email
                </div>
                <a
                  href={`mailto:${general.email}`}
                  className="text-gray-500 hover:text-[var(--color-primary)] transition-colors text-sm"
                >
                  {general.email}
                </a>
              </div>
            </div>

            {/* Offices */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-xl flex items-center justify-center shrink-0 mt-1">
                <MapPin size={20} className="text-[var(--color-primary)]" />
              </div>
              <div>
                <div className="font-bold text-[var(--color-secondary)] text-sm mb-3">
                  Our Offices
                </div>
                <ul className="space-y-2">
                  {visibleOffices.map((a) => (
                    <li key={`${a.area}-${a.address}`}>
                      <span className="text-[var(--color-primary)] font-semibold text-xs">
                        {a.area} —{" "}
                      </span>
                      <span className="text-gray-500 text-xs">{a.address}</span>
                    </li>
                  ))}
                  {!visibleOffices.length ? (
                    <li className="text-gray-400 text-xs">No office locations configured yet.</li>
                  ) : null}
                </ul>
              </div>
            </div>

            {/* Hours */}
            {pageConfig.sections.business_hours ? (
            <div className="bg-gray-50 rounded-2xl p-6">
              <h4 className="font-bold text-[var(--color-secondary)] text-sm mb-4">
                Business Hours
              </h4>
              <div className="space-y-2 text-sm">
                {pageConfig.business_hours.map(({ day, hours }) => (
                  <div key={day} className="flex justify-between">
                    <span className="text-gray-500">{day}</span>
                    <span className="font-semibold text-[var(--color-secondary)]">
                      {hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            ) : null}
          </div>

          {/* Right — form */}
          <div className="lg:col-span-3">
            <form
                onSubmit={handleSubmit}
                onFocusCapture={markStarted}
                className="relative bg-gray-50 rounded-2xl p-8 space-y-5"
              >
                <HoneypotField value={honeypot} onChange={setHoneypot} />
                {/* Row 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                      Full Name <span className="text-[var(--color-primary)]">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Smith"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="john@company.com.au"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                      Phone Number <span className="text-[var(--color-primary)]">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="04XX XXX XXX"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                      Service Required
                    </label>
                    <select
                      name="service"
                      value={form.service}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                    >
                      <option value="">Select a service...</option>
                      {serviceOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                    Message
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your facility and cleaning requirements..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-[var(--color-primary)] text-white py-4 rounded-xl font-bold hover:bg-[var(--color-primary-dark)] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Get My Free Quote
                      <Send size={16} />
                    </>
                  )}
                </button>
              </form>
          </div>
        </div>
      </div>
    </section>
  );
}

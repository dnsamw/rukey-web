import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'
import { getQuoteBannerConfig, getSiteSettings } from '@/lib/data/fetchers'
import { formatPhone, telHref } from '@/lib/utils/phone'

// Text is edited in admin → Page Sections; the phone number comes from Site Settings.
export default async function GetAQuoteBanner() {
  const [config, settings] = await Promise.all([getQuoteBannerConfig(), getSiteSettings()])
  const phone = settings.general.phone

  // Show the highlighted words in the accent colour, wherever they sit in the heading.
  const at = config.highlight ? config.heading.indexOf(config.highlight) : -1
  const heading =
    at >= 0 ? (
      <>
        {config.heading.slice(0, at)}
        <span className="text-[var(--color-primary)]">{config.highlight}</span>
        {config.heading.slice(at + config.highlight.length)}
      </>
    ) : (
      config.heading
    )

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 bg-[var(--color-secondary)]" />
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-[var(--color-primary)]/10 rounded-full" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[var(--color-primary)]/5 rounded-full" />
      <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="text-center lg:text-left max-w-2xl">
            {config.badge ? (
              <span className="inline-block bg-[var(--color-primary)]/20 text-[var(--color-primary)] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
                {config.badge}
              </span>
            ) : null}
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">
              {heading}
            </h2>
            {config.text ? (
              <p className="text-gray-300 text-base leading-relaxed">{config.text}</p>
            ) : null}
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-4 shrink-0">
            <Link
              href="/get-a-quote"
              className="inline-flex items-center justify-center gap-2 bg-[var(--color-primary)] text-white px-8 py-4 rounded-full font-bold hover:bg-[var(--color-primary)] transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
            >
              {config.button_label || 'Get a Free Quote'}
              <ArrowRight size={18} />
            </Link>
            {phone ? (
              <a
                href={telHref(phone)}
                className="inline-flex items-center justify-center gap-2 bg-white/10 text-white border border-white/20 px-8 py-4 rounded-full font-semibold hover:bg-white/20 transition-all duration-200"
              >
                <Phone size={18} className="text-[var(--color-primary)]" />
                {formatPhone(phone)}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

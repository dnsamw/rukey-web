import Link from 'next/link'
import { CheckCircle2, Phone } from 'lucide-react'
import { getSiteSettings } from '@/lib/data/fetchers'
import { formatPhone, telHref } from '@/lib/utils/phone'

// Where the contact and quote forms send visitors after a successful submit. Google Ads
// counts a visit to this page as a conversion, so it is kept out of search results and menus.
export const metadata = {
  title: 'Thank You',
  robots: { index: false, follow: false },
}

export default async function ThankYouPage() {
  const { general } = await getSiteSettings()

  return (
    <section className="bg-gray-50 py-24 px-4">
      <div className="mx-auto max-w-md bg-white rounded-2xl p-10 shadow-md text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-emerald-500" />
        </div>
        <h1 className="text-2xl font-black text-[var(--color-secondary)] mb-3">
          Thanks, we&apos;ll be in touch within one business day.
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Need us sooner? Call{' '}
          <a href={telHref(general.phone)} className="font-semibold text-[var(--color-primary)] hover:underline">
            {formatPhone(general.phone)}
          </a>
          .
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-block bg-[var(--color-primary)] text-white px-8 py-3 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] transition-colors"
          >
            Back to Home
          </Link>
          <a
            href={telHref(general.phone)}
            className="inline-flex items-center justify-center gap-2 border border-gray-200 text-[var(--color-secondary)] px-8 py-3 rounded-full font-semibold hover:bg-gray-50 transition-colors"
          >
            <Phone size={16} /> Call Us
          </a>
        </div>
      </div>
    </section>
  )
}

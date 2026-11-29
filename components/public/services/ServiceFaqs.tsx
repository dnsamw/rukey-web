import { ChevronDown } from 'lucide-react'
import SectionHeading from '@/components/public/shared/SectionHeading'
import PhoneText from '@/components/public/shared/PhoneText'
import type { ServiceFaq } from '@/types/service'

type Props = { faqs: ServiceFaq[] }

/**
 * FAQ list at the bottom of a service page (edited per service in admin → Services), with
 * FAQPage structured data so search engines can show the answers.
 */
export default function ServiceFaqs({ faqs }: Props) {
  const items = faqs.filter((f) => f.question.trim() && f.answer.trim())
  if (!items.length) return null

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }

  return (
    <section className="pb-24 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading label="FAQ" title="Frequently Asked Questions" />
        <div className="space-y-3">
          {items.map((f) => (
            <details key={f.question} className="group bg-gray-50 rounded-2xl px-6 py-4 open:shadow-sm">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[var(--color-secondary)]">
                {f.question}
                <ChevronDown
                  size={18}
                  className="text-[var(--color-primary)] shrink-0 transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="mt-3 text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                <PhoneText text={f.answer} linkClassName="font-semibold text-[var(--color-primary)] hover:underline" />
              </div>
            </details>
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
    </section>
  )
}

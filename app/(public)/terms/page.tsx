import Link from 'next/link'
import LegalPage from '@/components/public/legal/LegalPage'
import { getSiteSettings } from '@/lib/data/fetchers'
import { ABN, LEGAL_NAME, pageMetadata } from '@/lib/site'
import { formatPhone, telHref } from '@/lib/utils/phone'

// Wording supplied by the owner (2026-11-28). Change UPDATED whenever the text changes.
const UPDATED = '29 November 2026'

export const metadata = pageMetadata({
  title: 'Terms of Service',
  description: `Terms for using the ${LEGAL_NAME} website, quotes and offers.`,
  path: '/terms',
})

const linkClass = 'text-[var(--color-primary)] hover:underline'

export default async function TermsPage() {
  const { general } = await getSiteSettings()

  return (
    <LegalPage
      title="Terms of Service"
      updated={UPDATED}
      intro={
        <p>
          These terms apply to your use of rukeycleaning.com.au, operated by {LEGAL_NAME} (ABN {ABN}).
          By using this website, you agree to these terms.
        </p>
      }
      sections={[
        {
          heading: 'Website information',
          body: (
            <p>
              The content on this website is general information about our services. We work to
              keep it accurate and up to date, but it may change without notice.
            </p>
          ),
        },
        {
          heading: 'Quotes and services',
          body: (
            <p>
              Quotes are free and based on the information you give us and our site walk-through. A
              quote becomes binding only once we confirm it in writing and both parties agree on the
              scope, schedule and price. Our cleaning services are then provided under that written
              agreement.
            </p>
          ),
        },
        {
          heading: 'Offers',
          body: (
            <p>
              Promotional offers shown on this website, including our first-month offer, apply to
              new commercial clients who book a regular cleaning service. They are limited to one per
              business, can&apos;t be exchanged for cash or combined with other offers, and may be
              changed or withdrawn at any time. Any additional conditions will be set out in your
              written quote.
            </p>
          ),
        },
        {
          heading: 'Intellectual property',
          body: (
            <p>
              The Rukey name, logo, website content and images belong to {LEGAL_NAME} or are used
              with permission. Please don&apos;t copy or reuse them without our written consent.
            </p>
          ),
        },
        {
          heading: 'Liability',
          body: (
            <p>
              To the extent permitted by law, we&apos;re not liable for any loss arising from your
              use of this website or reliance on its general information. Nothing in these terms
              excludes your rights under the Australian Consumer Law.
            </p>
          ),
        },
        {
          heading: 'Privacy',
          body: (
            <p>
              Our{' '}
              <Link href="/privacy" className={linkClass}>
                Privacy Policy
              </Link>{' '}
              explains how we handle your personal information.
            </p>
          ),
        },
        {
          heading: 'Governing law',
          body: <p>These terms are governed by the laws of Victoria, Australia.</p>,
        },
        {
          heading: 'Contact',
          body: (
            <p>
              Questions about these terms? Email{' '}
              <a href={`mailto:${general.email}`} className={linkClass}>{general.email}</a> or call{' '}
              <a href={telHref(general.phone)} className={linkClass}>{formatPhone(general.phone)}</a>.
            </p>
          ),
        },
      ]}
    />
  )
}

import LegalPage from '@/components/public/legal/LegalPage'
import { getSiteSettings } from '@/lib/data/fetchers'
import { ABN, LEGAL_NAME, pageMetadata } from '@/lib/site'
import { formatPhone, telHref } from '@/lib/utils/phone'

// Wording supplied by the owner (2026-11-28). Change UPDATED whenever the text changes.
const UPDATED = '29 November 2026'

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: `How ${LEGAL_NAME} collects, uses and protects your personal information.`,
  path: '/privacy',
})

const linkClass = 'text-[var(--color-primary)] hover:underline'

export default async function PrivacyPage() {
  const { general, addresses } = await getSiteSettings()
  const email = <a href={`mailto:${general.email}`} className={linkClass}>{general.email}</a>
  const phone = <a href={telHref(general.phone)} className={linkClass}>{formatPhone(general.phone)}</a>
  const address = addresses[0]?.address

  return (
    <LegalPage
      title="Privacy Policy"
      updated={UPDATED}
      sections={[
        {
          heading: 'Who we are',
          body: (
            <p>
              This website is operated by {LEGAL_NAME} (ABN {ABN}), referred to as &quot;Rukey&quot;,
              &quot;we&quot; or &quot;us&quot;. Contact us at {email}, on {phone}
              {address ? <>, or at {address}</> : null}.
            </p>
          ),
        },
        {
          heading: 'What we collect',
          body: (
            <p>
              When you contact us or request a quote, we collect the details you give us. This may
              include your name, phone number, email address, business name, site address, the
              services you need and any message you send.
            </p>
          ),
        },
        {
          heading: 'Why we collect it',
          body: (
            <p>
              We use your details to respond to your enquiry, prepare quotes, deliver and manage our
              cleaning services, send invoices, and contact you about your service. We don&apos;t
              sell your personal information.
            </p>
          ),
        },
        {
          heading: 'Cookies and Google Ads',
          body: (
            <p>
              Our website uses cookies and Google tags (including Google Ads conversion tracking) to
              understand how visitors find us and which of our ads lead to enquiries. This
              information is collected by Google and does not identify you to us by name. You can
              manage how Google uses cookies for advertising at Google&apos;s Ads Settings (
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className={linkClass}>
                adssettings.google.com
              </a>
              ), and you can block or delete cookies in your browser settings.
            </p>
          ),
        },
        {
          heading: 'Who we share it with',
          body: (
            <p>
              We only share your information with service providers who help us run our business,
              and only as needed. These include our website host, Google (for website analytics and
              advertising), and Xero (for quotes, invoicing and accounts). We may also disclose
              information where the law requires it.
            </p>
          ),
        },
        {
          heading: 'How we keep it safe',
          body: (
            <p>
              We store your information securely and only Rukey staff who need it can access it. We
              keep it only as long as we need it for the purposes above or as required by law.
            </p>
          ),
        },
        {
          heading: 'Access and correction',
          body: (
            <p>
              You can ask to see, update or delete the personal information we hold about you by
              emailing {email}.
            </p>
          ),
        },
        {
          heading: 'Complaints',
          body: (
            <p>
              If you have a concern about how we&apos;ve handled your information, please email us
              first and we&apos;ll respond within 30 days. If you&apos;re not satisfied, you can
              contact the Office of the Australian Information Commissioner (OAIC) at{' '}
              <a href="https://www.oaic.gov.au" target="_blank" rel="noopener noreferrer" className={linkClass}>
                oaic.gov.au
              </a>
              .
            </p>
          ),
        },
        {
          heading: 'Changes to this policy',
          body: (
            <p>
              We may update this policy from time to time. The latest version will always be on this
              page, with the date it was last updated.
            </p>
          ),
        },
      ]}
    />
  )
}

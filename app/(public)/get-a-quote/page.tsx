import QuoteForm from '@/components/public/quote/QuoteForm'
import { pageMetadata } from '@/lib/site'
import { getServices, getSiteSettings } from '@/lib/data/fetchers'

export const metadata = pageMetadata({
  title: 'Get a Free Quote',
  description:
    "Request a free, fixed-price commercial cleaning quote. We cover Melbourne's South East, East & CBD. Licensed in VIC, no lock-in contract.",
  path: '/get-a-quote',
})

export default async function GetAQuotePage() {
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()])
  return (
    <QuoteForm
      serviceNames={services.map((s) => s.name)}
      phone={settings.general.phone}
      email={settings.general.email}
    />
  )
}

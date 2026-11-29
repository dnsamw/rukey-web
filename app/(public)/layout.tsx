import Navbar from '@/components/public/layout/Navbar'
import Footer from '@/components/public/layout/Footer'
import ThemeInjector from '@/components/ThemeInjector'
import { getServices, getSiteSettings } from '@/lib/data/fetchers'


export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])

  return (
    <div className="flex flex-col min-h-screen">
      <ThemeInjector theme={settings.theme} />
      <Navbar settings={settings} />
      <main className="flex-1">
        {children}
      </main>
      <Footer settings={settings} services={services} />
    </div>
  )
}
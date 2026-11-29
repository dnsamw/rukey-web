import HeroSlider from '@/components/public/home/HeroSlider'
import StatsBar from '@/components/public/home/StatsBar'
import ServicesGrid from '@/components/public/home/ServicesGrid'
import AboutSection from '@/components/public/home/AboutSection'
import VisionMissionValues from '@/components/public/home/VisionMissionValues'
import WhyChooseUs from '@/components/public/home/WhyChooseUs'
import Testimonials from '@/components/public/home/Testimonials'
import GetAQuoteBanner from '@/components/public/home/GetAQuoteBanner'
import ContactSection from '@/components/public/home/ContactSection'
import { getHeroSlides, getServices, getTestimonials, getSiteSettings, getBanners, getAboutPageConfig, getContactPageConfig, getStatsBarConfig, getWhyChooseUsConfig, getVisionMissionValuesConfig } from '@/lib/data/fetchers'
import MapSection from '@/components/public/shared/MapSection'
import ConfigurableBanner from '@/components/public/shared/ConfigurableBanner'
import { getBannerForPlacement } from '@/lib/utils/banners'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME } from '@/lib/site'

export const metadata = {
  title: { absolute: DEFAULT_TITLE },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'en_AU', siteName: SITE_NAME, url: '/', title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
}

export default async function HomePage() {
  const [slides, services, testimonials, settings, banners, aboutConfig, contactConfig, statsConfig, whyChooseUsConfig, vmvConfig] = await Promise.all([
    getHeroSlides(),
    getServices(),
    getTestimonials(),
    getSiteSettings(),
    getBanners(),
    getAboutPageConfig(),
    getContactPageConfig(),
    getStatsBarConfig(),
    getWhyChooseUsConfig(),
    getVisionMissionValuesConfig(),
  ])

  const homeAfterServicesBanner = getBannerForPlacement(banners, 'home_after_services')
  const homeAfterAboutBanner = getBannerForPlacement(banners, 'home_after_about')
  const homeBeforeContactBanner = getBannerForPlacement(banners, 'home_before_contact')

  return (
    <>
      <HeroSlider slides={slides} />
      <StatsBar config={statsConfig} />
      <ServicesGrid services={services} />
      {homeAfterServicesBanner ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ConfigurableBanner banner={homeAfterServicesBanner} />
        </div>
      ) : null}
      <AboutSection story={aboutConfig.story} />
      {homeAfterAboutBanner ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <ConfigurableBanner banner={homeAfterAboutBanner} />
        </div>
      ) : null}
      <VisionMissionValues config={vmvConfig} />
      <WhyChooseUs config={whyChooseUsConfig} />
      {testimonials.length > 0 && <Testimonials testimonials={testimonials} />}
      <GetAQuoteBanner />
      {homeBeforeContactBanner ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <ConfigurableBanner banner={homeBeforeContactBanner} />
        </div>
      ) : null}
      <ContactSection settings={settings} config={contactConfig} services={services} />
      {/* Same offices as the contact page, so both maps show the same location. */}
      <MapSection settings={settings} config={contactConfig} hideLeftpanel />
    </>
  )
}

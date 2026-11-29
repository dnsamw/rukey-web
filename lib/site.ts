import type { Metadata } from 'next'

// Fixed facts about the site, used in metadata, the footer and the legal pages.
// Contact details the owner edits (phone, email, address) live in site_settings instead.

export const SITE_URL = 'https://www.rukeycleaning.com.au'
export const SITE_NAME = 'Rukey Cleaning'
export const LEGAL_NAME = 'Rukey Cleaning and Facility Services Pty Ltd'
export const ABN = '71 695 507 049'

export const DEFAULT_TITLE = 'Commercial Cleaning Melbourne | Rukey Cleaning'
export const DEFAULT_DESCRIPTION =
  "Commercial cleaning across Melbourne's South East, East & CBD. Licensed in VIC. Free quote, no lock-in."

export const KEYWORDS = [
  'commercial cleaning melbourne',
  'office cleaning melbourne',
  'school cleaning melbourne',
  'childcare cleaning melbourne',
  'medical centre cleaning melbourne',
  'gym cleaning melbourne',
  'retail cleaning melbourne',
  'strata cleaning melbourne',
  'licensed labour hire cleaning victoria',
]

/**
 * Metadata for one public page: title, description, canonical URL, and the Open Graph and
 * Twitter cards used when the link is shared (WhatsApp, Facebook, LinkedIn).
 */
export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image,
}: {
  title: string
  description?: string
  path: string
  image?: string
}): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_AU',
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  }
}

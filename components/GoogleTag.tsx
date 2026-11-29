import Script from 'next/script'

// Google tag (gtag.js) on every page. Set NEXT_PUBLIC_GOOGLE_TAG_ID in Vercel to the ID from
// the snippet Google gives you (e.g. "AW-123456789" for Google Ads, "G-XXXXXXX" for Analytics).
// Leave it unset and no tag loads. Conversions: in Google Ads, count a page visit to /thank-you.
const TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID?.trim()

export default function GoogleTag() {
  if (!TAG_ID || !/^[A-Z]{1,3}-[A-Z0-9]+$/.test(TAG_ID)) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} strategy="afterInteractive" />
      <Script id="google-tag" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${TAG_ID}');`}
      </Script>
    </>
  )
}

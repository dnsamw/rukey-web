import { Resend } from 'resend'

export const FROM = 'Rukey Cleaning <noreply@rukeycleaning.com.au>'
/** Where enquiry notifications go. */
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'rukey.cleaning@gmail.com'
/** Where customers' replies to the confirmation emails go. */
export const REPLY_TO = process.env.REPLY_TO_EMAIL ?? 'hello@rukeycleaning.com.au'

let client: Resend | null = null

/** Created on first use, so a missing key fails the request that needs it, not the build. */
export function resend(): Resend {
  client ??= new Resend(process.env.RESEND_API_KEY)
  return client
}

/** Send several emails; log failures instead of throwing. Returns how many failed. */
export async function sendAll(
  label: string,
  messages: Parameters<Resend['emails']['send']>[0][],
): Promise<number> {
  const results = await Promise.allSettled(messages.map((m) => resend().emails.send(m)))
  let failed = 0
  results.forEach((r) => {
    const error = r.status === 'rejected' ? r.reason : r.value.error
    if (error) {
      failed += 1
      console.error(`${label} email failed:`, error)
    }
  })
  return failed
}

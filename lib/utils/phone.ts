// Australian phone numbers: display format and tap-to-call links.

/** "1300308158" -> "1300 308 158", "0412345678" -> "0412 345 678", "0398765432" -> "03 9876 5432". */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '')
  if (/^1[38]00\d{6}$/.test(digits)) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  if (/^04\d{8}$/.test(digits)) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  if (/^0[2378]\d{8}$/.test(digits)) return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`
  if (/^13\d{4}$/.test(digits)) return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4)}`
  return raw.trim()
}

/** tel: link for a phone number in any common format. */
export function telHref(raw: string): string {
  return `tel:${raw.replace(/[^\d+]/g, '')}`
}

/**
 * Finds Australian phone numbers inside running text: 1300/1800 numbers, 13 numbers, mobiles
 * and landlines, with or without spaces, and +61 forms.
 */
export const PHONE_IN_TEXT = /(?:\+61[\s-]?\(?0?\)?[2-478](?:[\s-]?\d){8}|\b0[2-478](?:[\s-]?\d){8}\b|\b1[38]00(?:[\s-]?\d){6}\b|\b13(?:[\s-]?\d){4}\b)/g

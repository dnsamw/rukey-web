// Small input helpers for the public form endpoints. No dependency on purpose.

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/
const PHONE_RE = /^[+()\d\s-]{6,20}$/
// 3, 4, 6 or 8 digit hex only: anything else is rejected before it reaches a <style> tag.
const HEX_COLOUR_RE = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

export class ValidationError extends Error {}

/** Trim, collapse control characters, and cap length. Returns '' for non-strings. */
export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  // Strip control characters except tab and newline.
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength)
}

/** Single-line text (names, subjects): newlines removed as well. */
export function cleanLine(value: unknown, maxLength: number): string {
  // Collapse line breaks first, then cap, so a \r\n does not use up the length limit.
  return cleanText(value, maxLength * 4).replace(/[\r\n\t]+/g, ' ').slice(0, maxLength).trim()
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value)
}

export function isPhone(value: string): boolean {
  return PHONE_RE.test(value)
}

export function isHexColour(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOUR_RE.test(value)
}

export function requireField(value: string, message: string): string {
  if (!value) throw new ValidationError(message)
  return value
}

/**
 * Name of the hidden honeypot field. Deliberately meaningless: a name like "website" or "url"
 * is recognised by browser autofill, which would fill it for a real visitor and lose the lead.
 */
export const HONEYPOT_FIELD = 'rk_hp_extra'

/**
 * Bot checks shared by every public form:
 * - the HONEYPOT_FIELD is hidden, so people never fill it in;
 * - `started_at` is when the visitor first focused the form, and a person takes longer than 3 seconds.
 * Returns why the submission looks automated, or null. It errs towards letting a submission
 * through: a missing timestamp is not treated as a bot, because losing a real lead costs more.
 */
export function botCheck(honeypot: unknown, startedAt: unknown): 'honeypot' | 'too_fast' | null {
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return 'honeypot'
  const started = Number(startedAt)
  if (!Number.isFinite(started) || started <= 0) return null
  return Date.now() - started < 3000 ? 'too_fast' : null
}

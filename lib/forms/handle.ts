import { NextResponse } from 'next/server'
import { clientIp, rateLimit } from '@/lib/security/rate-limit'
import { botCheck, HONEYPOT_FIELD, ValidationError } from '@/lib/security/validate'

export type FormResult = { ok: true } | { ok: false; error: string }

type Options = {
  /** Rate-limit bucket name, e.g. "quote". */
  name: string
  /** Submissions allowed per IP per window. */
  limit: number
  windowMs: number
  /** Reads, validates, saves and emails. Throw ValidationError for a message the visitor should see. */
  handle: (body: Record<string, unknown>) => Promise<void>
}

/**
 * Shared shape of the public form endpoints (quote, contact):
 * rate limit → parse JSON → bot checks → handler → JSON result.
 */
export async function handleJsonForm(req: Request, opts: Options): Promise<NextResponse<FormResult>> {
  const limited = rateLimit(`${opts.name}:${clientIp(req)}`, opts.limit, opts.windowMs)
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: 'Too many submissions. Please wait a few minutes, or call us.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSec) } },
    )
  }

  let body: Record<string, unknown>
  try {
    const parsed = await req.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    body = parsed
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  // Bots get a normal-looking success so they do not learn what tripped the check.
  // The reason is logged (never the visitor's data) so dropped real leads show up in the logs.
  const bot = botCheck(body[HONEYPOT_FIELD], body.started_at)
  if (bot) {
    console.warn(`${opts.name}: submission dropped by bot check (${bot})`)
    return NextResponse.json({ ok: true })
  }

  try {
    await opts.handle(body)
    return NextResponse.json({ ok: true })
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 })
    }
    console.error(`${opts.name} error:`, err)
    return NextResponse.json(
      { ok: false, error: 'Something went wrong. Please try again or call us directly.' },
      { status: 500 },
    )
  }
}

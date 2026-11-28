import { NextResponse } from 'next/server'
import { ADMIN_EMAIL, FROM, resend } from '@/lib/email/send'
import { getCareersPageConfig } from '@/lib/data/fetchers'
import { escapeHtml, escapeHtmlMultiline } from '@/lib/security/html'
import { clientIp, rateLimit } from '@/lib/security/rate-limit'
import { cleanLine, cleanText, isEmail, isPhone, botCheck, HONEYPOT_FIELD } from '@/lib/security/validate'

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

// Each accepted type is checked against the file's first bytes, not only the type the browser reports.
const RESUME_TYPES: Record<string, { ext: string; matches: (b: Uint8Array) => boolean }> = {
  'application/pdf': { ext: 'pdf', matches: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 }, // %PDF
  'application/msword': { ext: 'doc', matches: (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    ext: 'docx',
    matches: (b) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04, // zip
  },
}

function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status })
}

/** Where applications go: the careers page email set in admin, or the office address. */
async function recipient(): Promise<string> {
  const configured = (await getCareersPageConfig()).fallback.email?.trim() ?? ''
  return isEmail(configured) ? configured : ADMIN_EMAIL
}

export async function POST(req: Request) {
  const limited = rateLimit(`resume:${clientIp(req)}`, 3, 10 * 60 * 1000)
  if (!limited.ok) return fail('Too many submissions. Please wait a few minutes and try again.', 429)

  try {
    const form = await req.formData()

    const bot = botCheck(form.get(HONEYPOT_FIELD), form.get('started_at'))
    if (bot) {
      console.warn(`send-resume: submission dropped by bot check (${bot})`)
      return NextResponse.json({ ok: true })
    }

    const name = cleanLine(form.get('name'), 100)
    const email = cleanLine(form.get('email'), 254)
    const phone = cleanLine(form.get('phone'), 30)
    const jobTitle = cleanLine(form.get('job_title'), 150)
    const message = cleanText(form.get('message'), 3000)
    const file = form.get('resume')

    if (!name || !email || !(file instanceof File)) return fail('Name, email and resume are required.')
    if (!isEmail(email)) return fail('Please enter a valid email address.')
    if (phone && !isPhone(phone)) return fail('Please enter a valid phone number.')

    const type = RESUME_TYPES[file.type]
    if (!type) return fail('Only PDF and Word documents are accepted.')
    if (file.size > MAX_SIZE) return fail('File must be under 10 MB.')

    const bytes = Buffer.from(await file.arrayBuffer())
    if (!type.matches(bytes)) return fail('That file does not look like a PDF or Word document.')

    // Safe attachment name: letters, digits, dot, dash and underscore only; extension from the checked type.
    const base = file.name.replace(/\.[^.]*$/, '').replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 80) || 'resume'
    const filename = `${base}.${type.ext}`

    const row = (label: string, value: string) =>
      `<tr><td style="padding:8px 0;color:#555;width:120px;vertical-align:top">${label}</td><td style="padding:8px 0;color:#1E3A5F">${value}</td></tr>`

    const { error } = await resend().emails.send({
      from: FROM,
      to: await recipient(),
      replyTo: email,
      subject: jobTitle ? `Resume Application — ${jobTitle} — ${name}` : `Resume Submission from ${name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
          <h2 style="color:#1E3A5F;margin-bottom:4px">New Resume Submission</h2>
          ${jobTitle ? `<p style="color:#F97316;font-weight:600;margin:0 0 20px">Applying for: ${escapeHtml(jobTitle)}</p>` : ''}
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            ${row('Name', `<strong>${escapeHtml(name)}</strong>`)}
            ${row('Email', escapeHtml(email))}
            ${phone ? row('Phone', escapeHtml(phone)) : ''}
            ${message ? row('Message', escapeHtmlMultiline(message)) : ''}
          </table>
          <p style="font-size:12px;color:#888;margin-top:24px">Resume attached. Reply to this email to respond to the applicant.</p>
        </div>
      `,
      attachments: [{ filename, content: bytes }],
    })
    if (error) throw new Error(error.message)

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('send-resume error:', err)
    return fail('Failed to send. Please try again.', 500)
  }
}

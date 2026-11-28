import { adminClient } from '@/lib/supabase/admin'
import { handleJsonForm } from '@/lib/forms/handle'
import { ADMIN_EMAIL, FROM, REPLY_TO, sendAll } from '@/lib/email/send'
import { quoteAdminEmail, quoteConfirmationEmail } from '@/lib/email/templates'
import { rateLimit } from '@/lib/security/rate-limit'
import { cleanLine, cleanText, isEmail, isPhone, requireField, ValidationError } from '@/lib/security/validate'

/**
 * Public "Get a Quote" form. Validates, saves to quote_requests with the service-role
 * key (anonymous visitors have no direct insert rights), then emails the office and,
 * if an email was given, the customer.
 */
export async function POST(req: Request) {
  return handleJsonForm(req, {
    name: 'quote',
    limit: 5,
    windowMs: 10 * 60 * 1000,
    handle: async (body) => {
      const name = requireField(cleanLine(body.name, 100), 'Please enter your name.')
      const phone = requireField(cleanLine(body.phone, 30), 'Please enter your phone number.')
      if (!isPhone(phone)) throw new ValidationError('Please enter a valid phone number.')
      const email = cleanLine(body.email, 254)
      if (email && !isEmail(email)) throw new ValidationError('Please enter a valid email address.')
      const service = requireField(cleanLine(body.service, 120), 'Please choose a service.')

      const quote = {
        name,
        phone,
        email: email || null,
        company: cleanLine(body.company, 150) || null,
        service,
        facilitySize: cleanLine(body.facilitySize, 60) || null,
        frequency: cleanLine(body.frequency, 60) || null,
        address: cleanLine(body.address, 300) || null,
        message: cleanText(body.message, 3000) || null,
      }

      const { error } = await adminClient.from('quote_requests').insert({
        name: quote.name,
        email: quote.email,
        phone: quote.phone,
        company: quote.company,
        service: quote.service,
        facility_size: quote.facilitySize,
        frequency: quote.frequency,
        address: quote.address,
        message: quote.message,
      })
      if (error) throw new Error(`quote_requests insert: ${error.message}`)

      const messages: Parameters<typeof sendAll>[1] = [
        {
          from: FROM,
          to: ADMIN_EMAIL,
          ...(quote.email ? { replyTo: quote.email } : {}),
          subject: `New Quote Request from ${quote.name}`,
          html: quoteAdminEmail(quote),
        },
      ]
      // Cap confirmations per address so the form cannot be used to flood someone's inbox.
      if (quote.email && rateLimit(`quote-to:${quote.email.toLowerCase()}`, 3, 60 * 60 * 1000).ok) {
        messages.push({
          from: FROM,
          replyTo: REPLY_TO,
          to: quote.email,
          subject: "We've received your quote request — Rukey Cleaning",
          html: quoteConfirmationEmail(quote),
        })
      }
      // The request is saved, so an email failure is logged but not shown to the visitor.
      await sendAll('quote', messages)
    },
  })
}

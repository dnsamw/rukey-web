import { adminClient } from '@/lib/supabase/admin'
import { handleJsonForm } from '@/lib/forms/handle'
import { ADMIN_EMAIL, FROM, REPLY_TO, sendAll } from '@/lib/email/send'
import { contactAdminEmail, contactConfirmationEmail } from '@/lib/email/templates'
import { rateLimit } from '@/lib/security/rate-limit'
import { cleanLine, cleanText, isEmail, isPhone, requireField, ValidationError } from '@/lib/security/validate'

/**
 * Public contact form. Validates, saves to contact_messages with the service-role key
 * (anonymous visitors have no direct insert rights), then emails the office and,
 * if an email was given, the customer.
 */
export async function POST(req: Request) {
  return handleJsonForm(req, {
    name: 'contact',
    limit: 5,
    windowMs: 10 * 60 * 1000,
    handle: async (body) => {
      const name = requireField(cleanLine(body.name, 100), 'Please enter your name.')
      const phone = requireField(cleanLine(body.phone, 30), 'Please enter your phone number.')
      if (!isPhone(phone)) throw new ValidationError('Please enter a valid phone number.')
      const email = cleanLine(body.email, 254)
      if (email && !isEmail(email)) throw new ValidationError('Please enter a valid email address.')

      const contact = {
        name,
        phone,
        email: email || null,
        service: cleanLine(body.service, 120) || null,
        message: cleanText(body.message, 3000) || null,
      }

      const { error } = await adminClient.from('contact_messages').insert(contact)
      if (error) throw new Error(`contact_messages insert: ${error.message}`)

      const messages: Parameters<typeof sendAll>[1] = [
        {
          from: FROM,
          to: ADMIN_EMAIL,
          ...(contact.email ? { replyTo: contact.email } : {}),
          subject: `New Contact Message from ${contact.name}`,
          html: contactAdminEmail(contact),
        },
      ]
      // Cap confirmations per address so the form cannot be used to flood someone's inbox.
      if (contact.email && rateLimit(`contact-to:${contact.email.toLowerCase()}`, 3, 60 * 60 * 1000).ok) {
        messages.push({
          from: FROM,
          replyTo: REPLY_TO,
          to: contact.email,
          subject: 'Thanks for contacting Rukey Cleaning',
          html: contactConfirmationEmail(contact),
        })
      }
      // The message is saved, so an email failure is logged but not shown to the visitor.
      await sendAll('contact', messages)
    },
  })
}

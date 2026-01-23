import { Elysia, t } from 'elysia'
import { rateLimit } from 'elysia-rate-limit'
import { Resend } from 'resend'

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

export const ContactRoutes = new Elysia({ prefix: '/contact' })
  .use(rateLimit({ duration: 1000 * 60, max: 5 }))
  .post("/", async (ctx) => {
    try {
      const { name, email, subject, message } = ctx.body;

      const { RESEND_API_KEY } = process.env
      if (!RESEND_API_KEY) {
        console.error('Missing RESEND_API_KEY')
        return ctx.status(500, { message: 'Email service is not configured.' })
      }

      const resend = new Resend(RESEND_API_KEY)

      // IMPORTANT: Resend requires `from` to be a sender on a verified domain.
      // Do NOT set `from` to the user's email; use `replyTo` instead.
      const from = 'Expenselizer <contact@notifications.expenselizer.com>'
      const to = 'contact@notifications.expenselizer.com'
      const safeSubject = subject.replaceAll(/[\r\n]+/g, ' ').slice(0, 200)

      const safeMessage = escapeHtml(message)
      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)

      const text = `${message}\n\nFrom: ${name} (${email})`
      const html = `<p>${safeMessage.replaceAll('\n', '<br/>')}</p><br/><p>From: ${safeName} (${safeEmail})</p>`

      const { error } = await resend.emails.send({
        from,
        to,
        replyTo: email,
        subject: `Contact Form: ${safeSubject}`,
        text,
        html,
      })

      if (error) {
        console.error('Error sending contact form email:', error)
        return ctx.status(500, { message: 'Failed to submit contact form.' })
      }

      return ctx.status(200, { message: 'Contact form submitted successfully.' })

    } catch (error) {
      console.error("Error sending contact form email:", error);
      return ctx.status(500, { message: 'Failed to submit contact form.' });
    }
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      subject: t.String(),
      message: t.String()
    })
  })

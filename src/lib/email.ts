import { Resend } from 'resend'

export const resendClient = new Resend(process.env.RESEND_API_KEY!)

export async function sendTemplateEmail(to: string, template: string) {
  try {
    await resendClient.emails.send({
      template: {
        id: template,
        variables: {}
      },
      to,
    })
  } catch (error) {
    console.error("Error sending template email:", error);
  }
}
// Sends a form submission to the company's inbox. Settings come from .env.
import nodemailer from 'nodemailer'

export const FORM_NAMES = { contact: 'Contact enquiry', career: 'Job application', quote: 'Quote request' }

/** Returns '' once the email is accepted, otherwise a short reason it was not. */
export async function sendSubmission({ type, name, email, data, resume_name: filename, resume }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, MAIL_TO, ADMIN_EMAIL } = process.env
  if (!SMTP_HOST) return 'Email is not set up yet (SMTP settings are missing).'
  const port = Number(SMTP_PORT) || 587
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 20_000,
  })
  try {
    // Plain text only, so nothing a visitor types is ever read as markup.
    await transport.sendMail({
      from: SMTP_FROM || SMTP_USER || MAIL_TO || ADMIN_EMAIL,
      to: MAIL_TO || ADMIN_EMAIL,
      // Pressing Reply writes to the person who filled in the form.
      replyTo: { name, address: email },
      subject: `${FORM_NAMES[type]} from ${name}`.replace(/\s+/g, ' '),
      text: `${FORM_NAMES[type]} sent through the website.\n\n${data.map(([label, value]) => `${label}: ${value}`).join('\n')}\n`,
      attachments: resume ? [{ filename, content: resume }] : [],
    })
    return ''
  } catch (error) {
    console.error('[mail]', error.message)
    return `The mail server refused it: ${error.message}`.slice(0, 300)
  }
}

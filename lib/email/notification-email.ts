import { resend, FROM_EMAIL } from '@/lib/email/resend'
import { NOTIFICATION_TYPES as TYPES, notificationLink, type EmailCategory } from '@/lib/notifications/links'

// Email copy of a bell notification, in the same style as the account emails
// in supabase/email-templates. Server-only: called from lib/notifications/create.ts.

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.propzuri.com').replace(/\/$/, '')
const FONT = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'
const P = `margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:24px;color:#3a4656;`

export type { EmailCategory }

export function emailCategory(type: string): EmailCategory {
  return TYPES[type]?.category ?? 'always'
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export function renderNotificationEmail(input: {
  type: string
  title: string
  message: string
  data?: Record<string, any>
  firstName?: string | null
}) {
  const conf = TYPES[input.type] ?? TYPES.system
  const url = `${SITE_URL}${notificationLink(input.type, input.data)}`
  const title = escapeHtml(input.title)
  const message = escapeHtml(input.message)
  const greeting = input.firstName ? `Hi ${escapeHtml(input.firstName)},` : 'Hi there,'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${message}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff">
<tr><td align="center" style="padding:28px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
<tr><td style="padding:0 0 28px;">
<a href="${SITE_URL}" target="_blank"><img src="https://www.propzuri.com/propzuri-logo.png" width="148" alt="Propzuri" style="display:block;width:148px;height:auto;border:0;"></a>
</td></tr>
<tr><td>
<p style="${P}">${greeting}</p>
<p style="margin:0 0 8px;font-family:${FONT};font-size:18px;line-height:26px;font-weight:700;color:#14284b;">${title}</p>
<p style="${P}">${message}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;"><tr>
<td bgcolor="#15803d" style="border-radius:10px;"><a href="${url}" target="_blank" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">${conf.button}</a></td>
</tr></table>
<p style="${P}margin:0;">Thanks,<br>The Propzuri team</p>
</td></tr>
<tr><td style="padding:32px 0 0;">
<p style="margin:0;padding-top:16px;border-top:1px solid #ebebeb;font-family:${FONT};font-size:12px;line-height:19px;color:#6a6a6a;">
You are getting this because you have a Propzuri account. <a href="${SITE_URL}/settings" style="color:#6a6a6a;">Change your email settings</a>.<br>Propzuri &middot; Buy and sell property without an agent &middot; <a href="mailto:info@propzuri.com" style="color:#6a6a6a;">info@propzuri.com</a>
</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`

  const text = `${input.firstName ? `Hi ${input.firstName},` : 'Hi there,'}\n\n${input.title}\n${input.message}\n\n${conf.button}: ${url}\n\nThe Propzuri team\nChange your email settings: ${SITE_URL}/settings`
  return { html, text, subject: input.title }
}

export async function sendNotificationEmail(to: string, email: { html: string; text: string; subject: string }) {
  return resend.emails.send({
    from: `Propzuri <${FROM_EMAIL}>`,
    to,
    replyTo: FROM_EMAIL,
    subject: email.subject,
    html: email.html,
    text: email.text,
  })
}

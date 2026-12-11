'use server'

import { headers } from 'next/headers'
import { resend, FROM_EMAIL, SUPPORT_EMAIL } from '@/lib/email/resend'
import { checkRateLimit, emailRateLimit } from '@/lib/security/rate-limit'

export type ContactState = { ok: boolean; error?: string } | null

const TOPICS: Record<string, string> = {
  buying: 'Buying a property',
  selling: 'Selling a property',
  legal: 'Legal or conveyancing',
  technical: 'Technical support',
  billing: 'Billing and payments',
  other: 'Other',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The contact form on /contact: emails the message to Propzuri, with Reply-To set to the visitor. */
export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Hidden field that people never fill in; bots usually do.
  if (String(form.get('website') ?? '').trim()) return { ok: true }

  const firstName = String(form.get('firstName') ?? '').trim().slice(0, 80)
  const lastName = String(form.get('lastName') ?? '').trim().slice(0, 80)
  const email = String(form.get('email') ?? '').trim().slice(0, 200)
  const topic = TOPICS[String(form.get('subject') ?? '')] ?? 'Other'
  const message = String(form.get('message') ?? '').trim().slice(0, 5000)

  if (!firstName || !email || !message) return { ok: false, error: 'Please fill in your name, email and message.' }
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please check your email address.' }

  const h = await headers()
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown'
  const limit = await checkRateLimit(emailRateLimit, `contact:${ip}`)
  if (!limit.success) return { ok: false, error: 'Too many messages. Please try again later or email info@propzuri.com.' }

  const name = [firstName, lastName].filter(Boolean).join(' ')
  try {
    const { error } = await resend.emails.send({
      from: `Propzuri website <${FROM_EMAIL}>`,
      to: SUPPORT_EMAIL,
      replyTo: email,
      subject: `Contact form: ${topic} (${name})`,
      text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
    })
    if (error) throw new Error(error.message)
    return { ok: true }
  } catch (err) {
    console.error('Contact form email failed:', err)
    return { ok: false, error: "Your message couldn't be sent. Please email info@propzuri.com directly." }
  }
}

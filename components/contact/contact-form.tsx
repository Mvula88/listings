'use client'

import { useActionState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { primaryButton } from '@/components/site/brand'
import { sendContactMessage, type ContactState } from '@/lib/actions/contact'

const labelClass = 'text-[14px] font-semibold text-navy'
const fieldClass =
  'h-12 rounded-[10px] border-hairline bg-white px-4 text-[16px] text-navy shadow-none md:text-[16px] focus-visible:ring-2 focus-visible:ring-brand-600'

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, null)

  if (state?.ok) {
    return (
      <div role="status" className="py-6">
        <p className="text-[20px] font-semibold text-navy">Thank you. Your message is on its way.</p>
        <p className="mt-2 text-[16px] leading-relaxed text-graphite">We&apos;ll reply to the email address you gave us.</p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-5">
      {/* Spam trap: hidden from people, often filled in by bots */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName" className={labelClass}>
            First name
          </Label>
          <Input id="firstName" name="firstName" autoComplete="given-name" required className={fieldClass} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName" className={labelClass}>
            Last name
          </Label>
          <Input id="lastName" name="lastName" autoComplete="family-name" className={fieldClass} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className={labelClass}>
          Email
        </Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject" className={labelClass}>
          Subject
        </Label>
        <select
          id="subject"
          name="subject"
          className="h-12 w-full rounded-[10px] border border-hairline bg-white px-4 text-[16px] text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          required
          defaultValue=""
        >
          <option value="" disabled>
            Select a topic
          </option>
          <option value="buying">Buying a property</option>
          <option value="selling">Selling a property</option>
          <option value="legal">Legal or conveyancing</option>
          <option value="technical">Technical support</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="message" className={labelClass}>
          Message
        </Label>
        <Textarea
          id="message"
          name="message"
          placeholder="Tell us how we can help"
          rows={5}
          required
          maxLength={5000}
          className="resize-none rounded-[10px] border-hairline bg-white px-4 py-3 text-[16px] text-navy shadow-none md:text-[16px] focus-visible:ring-2 focus-visible:ring-brand-600"
        />
      </div>
      {state && !state.ok && (
        <p role="alert" className="rounded-[10px] bg-red-50 px-4 py-3 text-[15px] text-red-700">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`w-full ${primaryButton} disabled:opacity-60`}>
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}

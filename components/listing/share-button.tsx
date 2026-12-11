'use client'

import { useState } from 'react'
import { Check, Share } from 'lucide-react'

/** Shares the listing with the phone's share sheet, or copies the link on a computer. */
export function ShareButton({ title, variant = 'text' }: { title: string; variant?: 'text' | 'overlay' }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Closed the share sheet: nothing to do
    }
  }

  const Icon = copied ? Check : Share
  if (variant === 'overlay') {
    return (
      <button
        type="button"
        onClick={share}
        aria-label={copied ? 'Link copied' : 'Share this listing'}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-charcoal shadow-sm"
      >
        <Icon className="h-4 w-4" aria-hidden />
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={share}
      className="flex min-h-[40px] items-center gap-2 rounded-[8px] px-2.5 text-[14px] font-semibold text-charcoal underline-offset-4 hover:bg-[#f4f4f4] hover:underline"
    >
      <Icon className="h-4 w-4" aria-hidden />
      {copied ? 'Link copied' : 'Share'}
    </button>
  )
}

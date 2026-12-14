// Building blocks for Propzuri's public pages, in the same style as the /sell page and the ads:
// white page, Inter, navy headings with one green phrase, small spaced green capitals,
// hairlines instead of boxes, and the roofline signature.

import type { ReactNode } from 'react'

/**
 * The signature line from the ads: flat, then the logo's two overlapping roofs, then flat again.
 * The roofs keep their shape at every width; only the flat parts stretch.
 */
export function Roofline({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-end ${className}`} aria-hidden="true">
      <div className="h-[2px] flex-1 bg-brand-600" />
      <svg viewBox="0 0 112 46" className="block h-[46px] w-[112px] shrink-0" fill="none">
        <path d="M0 45 L46 1 L92 45 H112" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M40 45 L76 11 L112 45" stroke="#14284B" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div className="h-[2px] w-[14%] bg-brand-600" />
    </div>
  )
}

/** Small spaced green capitals above a heading, e.g. "For sellers". */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-700 ${className}`}>{children}</p>
}

/** Green phrase inside a heading: "Three steps. <Accent>No agent.</Accent>" */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="text-brand-700">{children}</span>
}

/** Page width and side padding used on every public page. */
export const container = 'mx-auto max-w-[1200px] px-4 md:px-6 lg:px-10'

/** Section rhythm: hairline on top, generous space. */
export const section = 'border-t border-hairline'
export const sectionInner = `${container} py-10 md:py-14`

/** Headings */
export const h1Class = 'text-[26px] font-extrabold leading-[1.15] tracking-[-0.015em] text-navy md:text-[32px]'
export const h2Class = 'text-[22px] font-bold leading-[1.2] tracking-[-0.015em] text-navy md:text-[26px]'
export const h3Class = 'text-[17px] font-semibold tracking-[-0.01em] text-navy'

/** Body text */
export const leadClass = 'text-[15px] leading-relaxed text-graphite md:text-[16px]'
export const bodyClass = 'text-[15px] leading-relaxed text-graphite'

/** Buttons */
export const primaryButton =
  'inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-6 text-[16px] font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2'
export const secondaryButton =
  'inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-hairline bg-white px-6 text-[16px] font-semibold text-navy transition-colors hover:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2'
export const textLink = 'font-semibold text-navy underline-offset-4 hover:underline'

/** A soft panel for a key figure or form (the receipt card on /sell). */
export const panel = 'rounded-[14px] bg-[#faf9f6] p-7 md:p-9'

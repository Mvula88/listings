// Shared frame for the sign-in and sign-up pages, in the same calm style as /sell:
// white page, slim top bar with the logo, navy headings with one green phrase, hairlines.

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Accent, Eyebrow } from '@/components/site/brand'

/** Form field styles shared by every auth page. */
export const authInput =
  'h-12 w-full rounded-[10px] border border-hairline bg-white px-4 text-[16px] text-charcoal shadow-none md:text-[16px] placeholder:text-[#9a9a9a] focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25 disabled:cursor-not-allowed disabled:opacity-60'
export const authSelectTrigger =
  'h-12 w-full rounded-[10px] border border-hairline bg-white px-4 text-[16px] text-charcoal shadow-none md:text-[16px] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25'
export const authTextarea =
  'min-h-[120px] w-full rounded-[10px] border border-hairline bg-white px-4 py-3 text-[16px] text-charcoal shadow-none md:text-[16px] placeholder:text-[#9a9a9a] focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25'
export const authCheckbox =
  'mt-0.5 h-5 w-5 rounded-[5px] border-[#bdbdbd] shadow-none focus-visible:ring-2 focus-visible:ring-brand-600 data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600 data-[state=checked]:text-white'
export const authLabel ='text-[14px] font-semibold leading-none text-navy'
export const authHint = 'text-[13px] leading-relaxed text-graphite'
export const authFieldError = 'text-[14px] text-red-700'
export const authErrorBox = 'rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] leading-relaxed text-red-800'
export const authNoticeBox = 'rounded-[10px] bg-[#faf9f6] px-4 py-3 text-[14px] leading-relaxed text-charcoal'
export const authH1 = 'text-[26px] font-extrabold leading-[1.15] tracking-[-0.015em] text-navy md:text-[32px]'
export const authSubtitle = 'mt-2 text-[15px] leading-relaxed text-graphite'
export const authInlineLink = 'font-semibold text-brand-700 underline-offset-4 hover:underline'

/** Slim top bar: logo home on the left, one quiet link on the right. */
export function AuthTopBar({ prompt, linkText, href }: { prompt?: string; linkText?: string; href?: string }) {
  return (
    <header className="border-b border-hairline">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-6 lg:px-10">
        <Link href="/" aria-label="Propzuri home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/propzuri-logo.svg" alt="Propzuri" className="h-9 w-auto" />
        </Link>
        {href && linkText && (
          <p className="text-right text-[14px] text-graphite">
            {prompt && <span className="hidden sm:inline">{prompt} </span>}
            <Link href={href} className="font-semibold text-navy underline-offset-4 hover:underline">
              {linkText}
            </Link>
          </p>
        )}
      </div>
    </header>
  )
}

const points = [
  { title: 'Free to list', text: 'Listing your property on Propzuri costs nothing.' },
  { title: 'Talk to buyers directly', text: 'Buyers and sellers message each other on Propzuri. No agent in between.' },
  { title: 'A verified conveyancer handles the transfer', text: 'When you agree a price, a verified conveyancer drafts the deed of sale and registers the transfer.' },
]

/** The calm panel beside the form on desktop. */
export function AuthSidePanel({ firstPointText }: { firstPointText?: string }) {
  return (
    <aside className="hidden lg:block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-photo-empty">
        <Image src="/sell/hero.jpg" alt="" fill sizes="520px" className="object-cover" />
      </div>
      <div className="mt-6 rounded-[14px] bg-[#faf9f6] p-8">
        <Eyebrow>Why Propzuri</Eyebrow>
        <h2 className="mt-3 text-[22px] font-bold leading-[1.15] tracking-[-0.02em] text-navy">
          Buy and sell property <Accent>directly.</Accent>
        </h2>
        <ul className="mt-6">
          {points.map((p, i) => (
            <li key={p.title} className="border-t border-[#e6e3dd] py-4 last:pb-0">
              <p className="text-[16px] font-semibold text-navy">{p.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-graphite">
                {i === 0 && firstPointText ? firstPointText : p.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

/**
 * Page frame. With `aside`, the form sits on the left and the panel on the right on desktop;
 * on phones it is a single centred column.
 */
export function AuthShell({
  topBar,
  aside,
  children,
}: {
  topBar: ReactNode
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-white text-charcoal">
      {topBar}
      <main className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 md:px-6 md:pt-14 lg:px-10 lg:pt-16">
        {aside ? (
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:justify-between lg:gap-16 xl:grid-cols-[minmax(0,460px)_minmax(0,560px)]">
            <div className="mx-auto w-full max-w-[440px] lg:mx-0">{children}</div>
            {aside}
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[440px]">{children}</div>
        )}
      </main>
    </div>
  )
}

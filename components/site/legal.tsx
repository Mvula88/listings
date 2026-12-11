// Calm long-form reading layout for legal pages (terms, privacy, lawyer agreement):
// one text column of about 720px, navy headings, graphite body, hairlines between sections,
// and a sticky contents list on large screens.

import type { ReactNode } from 'react'
import { container } from '@/components/site/brand'

/** Typography for the text column. Styles plain h2/h3/p/ul/ol/table/strong/a inside it. */
export const legalProse = [
  'text-[16px] leading-[1.75] text-graphite md:text-[17px]',
  '[&_h2]:text-[24px] [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] [&_h2]:text-navy md:[&_h2]:text-[28px]',
  '[&_h3]:mt-8 [&_h3]:text-[18px] [&_h3]:font-semibold [&_h3]:tracking-[-0.01em] [&_h3]:text-navy md:[&_h3]:text-[19px]',
  '[&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5',
  '[&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-navy',
  '[&_a]:font-semibold [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-700',
].join(' ')

/** One numbered part of a legal text, with a hairline above it. */
export function LegalSection({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-hairline py-10 first:border-t-0 first:pt-0 md:py-12">
      {children}
    </section>
  )
}

export type ContentsItem = { href: string; label: string }

/** Text column with an optional sticky contents list beside it on large screens. */
export function LegalLayout({ contents, children }: { contents?: ContentsItem[]; children: ReactNode }) {
  return (
    <div className="border-t border-hairline">
      <div
        className={`${container} py-12 md:py-16 ${
          contents ? 'lg:grid lg:grid-cols-[220px_minmax(0,720px)] lg:gap-16' : ''
        }`}
      >
        {contents && (
          <nav aria-label="Contents" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-700">Contents</p>
              <ol className="mt-4 space-y-1 border-l border-hairline">
                {contents.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[14px] leading-snug text-graphite transition-colors hover:border-navy hover:text-navy"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        )}
        <div className={`max-w-[720px] ${legalProse}`}>{children}</div>
      </div>
    </div>
  )
}

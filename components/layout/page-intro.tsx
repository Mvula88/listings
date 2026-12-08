/**
 * Plain page heading used at the top of public pages, like NamBuyer's inner pages:
 * a condensed heading, one or two lines of text, and optional buttons below.
 */
export function PageIntro({
  title,
  text,
  eyebrow,
  children,
}: {
  title: React.ReactNode
  text?: React.ReactNode
  /** Small label above the heading, e.g. "Launch offer: 100% free" */
  eyebrow?: React.ReactNode
  /** Buttons or links shown under the text */
  children?: React.ReactNode
}) {
  return (
    <section className="border-b border-stone-200 bg-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 sm:pt-14 sm:pb-12">
        {eyebrow && (
          <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded bg-fresh-300 px-2.5 py-1 text-[13px] font-semibold text-brand-900">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl text-4xl sm:text-5xl font-bold leading-[1.05] text-ink">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-[17px] sm:text-lg text-stone-600 leading-relaxed">{text}</p>}
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  )
}

/** Button styles shared by public pages (same as NamBuyer). */
export const greenButtonClass =
  'inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-6 py-3 text-[15px] font-semibold text-white transition-colors'
export const outlineButtonClass =
  'inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-6 py-3 text-[15px] font-semibold text-ink transition-colors'

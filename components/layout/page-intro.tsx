import { Eyebrow, container, h1Class, leadClass, primaryButton, secondaryButton } from '@/components/site/brand'

/**
 * Top of a public page, in the /sell style: small green capitals, a large navy heading
 * (wrap one phrase in <Accent> for green), a line of text, and optional buttons.
 */
export function PageIntro({
  title,
  text,
  eyebrow,
  children,
}: {
  title: React.ReactNode
  text?: React.ReactNode
  /** Small spaced capitals above the heading, e.g. "For sellers" */
  eyebrow?: React.ReactNode
  /** Buttons or links shown under the text */
  children?: React.ReactNode
}) {
  return (
    <section className="bg-white">
      <div className={`${container} pt-12 pb-12 md:pt-20 md:pb-16`}>
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className={`max-w-[860px] ${h1Class}`}>{title}</h1>
        {text && <p className={`mt-5 max-w-[640px] ${leadClass}`}>{text}</p>}
        {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </section>
  )
}

/** Button styles shared by public pages (same as /sell). */
export const greenButtonClass = primaryButton
export const outlineButtonClass = secondaryButton

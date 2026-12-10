import Link from 'next/link'
import { Ban, MessageSquare, ShieldCheck } from 'lucide-react'

const trustPoints = [
  { icon: ShieldCheck, title: 'Verified lawyer', text: 'Every transfer is handled by a vetted conveyancer.' },
  { icon: Ban, title: 'No commission', text: 'Keep what an agent would have taken.' },
  { icon: MessageSquare, title: 'Deal directly', text: 'Talk to buyers and sellers yourself.' },
]

/**
 * The main message, kept compact so listings stay in the first screen.
 * Phones: a small card. Tablet: the trust points sit under the message.
 * Desktop: two columns, message on the left and the three trust points on the
 * right, centred on the band.
 */
export function MessageCard({ sellHref }: { sellHref: string }) {
  return (
    <section
      aria-labelledby="home-message"
      className="rounded-[16px] bg-mint p-[18px] md:rounded-[20px] md:p-7 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-8 lg:py-8"
    >
      <div className="lg:min-w-0 lg:max-w-[600px]">
        <h1
          id="home-message"
          className="text-[22px] font-extrabold leading-[1.2] tracking-[-0.015em] text-navy md:text-[28px] lg:text-[32px]"
        >
          Sell your property <span className="text-brand-600">without an agent.</span>
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[#4a4a4a] md:mt-3 md:text-[16px]">
          Buyers and sellers deal directly, and a verified lawyer handles the transfer. No estate agent, no
          commission.
        </p>
        <Link
          href={sellHref}
          className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-mint md:mt-5"
        >
          List it free
        </Link>
      </div>

      {/* Trust points: tablet and desktop only */}
      <ul className="mt-7 hidden grid-cols-3 gap-8 border-t border-[#dfe9e1] pt-6 md:grid lg:mt-0 lg:w-[480px] lg:shrink-0 lg:gap-6 lg:border-t-0 lg:pt-0">
        {trustPoints.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
              <Icon className="h-[18px] w-[18px] text-brand-600" strokeWidth={1.75} aria-hidden />
            </span>
            <p className="mt-3 text-[14px] font-semibold text-navy">{title}</p>
            <p className="mt-1 text-[13px] leading-snug text-graphite">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

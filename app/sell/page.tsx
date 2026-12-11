import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { HomeHeader } from '@/components/home/home-header'
import { HomeFooter } from '@/components/home/home-footer'

// Landing page for sellers, where the Facebook ads send people.
// Same look as the ads: white page, Inter, navy and one green, hairlines, and the roofline.

export const metadata: Metadata = {
  title: 'Sell your property free, without an agent | Propzuri',
  description:
    'List your house, flat, plot or farm free on Propzuri. Talk to buyers directly, keep the agent commission, and let a verified conveyancer handle the transfer.',
}

const steps = [
  { n: '01', title: 'List it free', text: 'Photos, price and the details. It takes a few minutes, and listing is free.' },
  { n: '02', title: 'Talk to buyers', text: 'Buyers message you on Propzuri. Agree viewings and receive offers.' },
  { n: '03', title: 'Sign with a lawyer', text: 'When you agree a price, a verified conveyancer handles the transfer.' },
]

const kinds = [
  ['Houses', 'Family homes'],
  ['Flats', 'Apartments'],
  ['Townhouses', 'Sectional title'],
  ['Plots', 'Erven and land'],
  ['Farms', 'Smallholdings and farms'],
  ['Commercial', 'Shops and offices'],
]

const questions = [
  {
    q: 'Is listing really free?',
    a: 'Yes. Listing your property on Propzuri costs nothing, now and later.',
  },
  {
    q: 'Who handles the legal side?',
    a: 'A verified conveyancer drafts the deed of sale and registers the transfer. You agree their fee with them directly, as in any property sale.',
  },
  {
    q: 'Is my phone number shown on the listing?',
    a: 'No. Buyers see your first name and message you on Propzuri. Your number is shared only once you both agree, for example for a viewing.',
  },
  {
    q: 'Does someone check my listing?',
    a: 'Yes. Our team reviews every listing before it goes live, so buyers can trust what they see.',
  },
]

/**
 * The signature line from the ads: flat, then the logo's two overlapping roofs, then flat again.
 * The roofs keep their shape at every width; only the flat parts stretch.
 */
function Roofline({ className = '' }: { className?: string }) {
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

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-700">{children}</p>
}

export default async function SellPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const name = user
    ? ((await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()).data as { full_name?: string } | null)
        ?.full_name ?? user.email ?? null
    : null

  // Signed in: straight to the listing form. Otherwise sign up as a seller, then continue to the form.
  const listHref = user ? '/properties/new' : '/register?type=seller&next=/properties/new'

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <HomeHeader signedIn={Boolean(user)} name={name} sellHref={listHref} />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pt-10 md:px-6 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-10 lg:pt-20">
          <div>
            <Label>For sellers</Label>
            <h1 className="mt-4 text-[40px] font-bold leading-[1.05] tracking-[-0.035em] text-navy md:text-[56px] lg:text-[64px]">
              Sell your property.
              <br />
              <span className="text-brand-700">Keep the commission.</span>
            </h1>
            <p className="mt-6 max-w-[520px] text-[18px] leading-relaxed text-graphite md:text-[19px]">
              List free, talk to buyers yourself, and let a verified conveyancer handle the transfer. No estate agent
              in between.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={listHref}
                className="inline-flex h-12 items-center rounded-[10px] bg-brand-600 px-6 text-[16px] font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                List your property free
              </Link>
              <Link href="/how-it-works" className="inline-flex h-12 items-center px-2 text-[16px] font-semibold text-navy underline-offset-4 hover:underline">
                How it works
              </Link>
            </div>
            <p className="mt-4 text-[14px] text-graphite">Free to list. Every listing is checked before it goes live.</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-photo-empty lg:aspect-[5/4]">
            <Image src="/sell/hero.jpg" alt="" fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </div>
        </section>

        <div className="mx-auto mt-14 max-w-[1200px] px-4 md:mt-20 md:px-6 lg:px-10">
          <Roofline />
        </div>

        {/* The maths */}
        <section className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 md:px-6 md:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <div>
            <Label>The maths</Label>
            <h2 className="mt-4 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-navy md:text-[44px]">
              The best agent
              <br />
              is <span className="text-brand-700">no agent.</span>
            </h2>
            <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-graphite">
              Estate agents usually take around 5% of the price. On Propzuri you sell directly, so that money stays with
              you.
            </p>
          </div>
          <div className="rounded-[14px] bg-[#faf9f6] p-7 md:p-9" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <p className="text-center text-[13px] font-semibold uppercase tracking-[0.2em] text-graphite">Sale of a N$ 1,000,000 home</p>
            <div className="mt-6 border-t border-dashed border-[#d9d5cc] pt-5">
              <p className="text-[14px] text-graphite">Through an estate agent</p>
              <div className="mt-1 flex justify-between text-[17px] text-navy">
                <span>Commission, about 5%</span>
                <span className="font-semibold">N$ 50,000</span>
              </div>
            </div>
            <div className="mt-5 border-t border-dashed border-[#d9d5cc] pt-5">
              <p className="text-[14px] text-graphite">On Propzuri</p>
              <div className="mt-1 flex justify-between text-[17px] text-navy">
                <span>Listing fee</span>
                <span className="font-semibold">N$ 0</span>
              </div>
              <div className="mt-1 flex justify-between text-[17px] text-navy">
                <span>Agent commission</span>
                <span className="font-semibold">None</span>
              </div>
            </div>
            <div className="mt-5 flex justify-between border-t-[3px] border-double border-navy pt-4 text-[20px] font-bold">
              <span className="text-navy">You keep</span>
              <span className="text-brand-700">N$ 50,000</span>
            </div>
            <p className="mt-5 text-center text-[13px] text-graphite">Example only. Your lawyer&apos;s transfer costs apply either way.</p>
          </div>
        </section>

        {/* Steps */}
        <section className="border-t border-hairline">
          <div className="mx-auto max-w-[1200px] px-4 py-14 md:px-6 md:py-20 lg:px-10">
            <Label>Selling, simplified</Label>
            <h2 className="mt-4 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-navy md:text-[44px]">
              Three steps. <span className="text-brand-700">No agent.</span>
            </h2>
            <ol className="mt-10 grid gap-0 md:grid-cols-3 md:gap-10">
              {steps.map((s) => (
                <li key={s.n} className="border-t border-hairline py-6 md:border-t-2 md:border-navy md:pt-6">
                  <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-brand-700">{s.n}</span>
                  <h3 className="mt-4 text-[20px] font-semibold text-navy">{s.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-graphite">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What you can list */}
        <section className="border-t border-hairline">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 md:px-6 md:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-10">
            <div>
              <Label>What you can list</Label>
              <h2 className="mt-4 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-navy md:text-[44px]">
                Every kind of <span className="text-brand-700">property.</span>
              </h2>
              <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[14px] bg-photo-empty lg:block">
                <Image src="/sell/inside.jpg" alt="" fill sizes="520px" className="object-cover" />
              </div>
            </div>
            <ul className="self-center border-t-2 border-navy">
              {kinds.map(([name, note], i) => (
                <li key={name} className="flex items-baseline justify-between gap-4 border-b border-hairline py-4">
                  <span className="flex items-baseline gap-4">
                    <span className="w-6 text-[14px] font-medium text-brand-700">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[22px] font-semibold tracking-[-0.01em] text-navy">{name}</span>
                  </span>
                  <span className="text-right text-[15px] text-graphite">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Questions */}
        <section className="border-t border-hairline bg-[#faf9f6]">
          <div className="mx-auto max-w-[1200px] px-4 py-14 md:px-6 md:py-20 lg:px-10">
            <Label>Good to know</Label>
            <h2 className="mt-4 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-navy md:text-[44px]">Questions sellers ask</h2>
            <dl className="mt-10 grid gap-x-16 md:grid-cols-2">
              {questions.map((item) => (
                <div key={item.q} className="border-t border-[#e6e3dd] py-6">
                  <dt className="text-[18px] font-semibold text-navy">{item.q}</dt>
                  <dd className="mt-2 text-[16px] leading-relaxed text-graphite">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Final call */}
        <section className="mx-auto max-w-[1200px] px-4 pt-16 text-center md:px-6 md:pt-24 lg:px-10">
          <Label>Free to list. Forever.</Label>
          <h2 className="mx-auto mt-4 max-w-[760px] text-[34px] font-bold leading-[1.08] tracking-[-0.035em] text-navy md:text-[52px]">
            Your price. Your buyer. <span className="text-brand-700">Your sale.</span>
          </h2>
          <Link
            href={listHref}
            className="mt-8 inline-flex h-12 items-center rounded-[10px] bg-brand-600 px-7 text-[16px] font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            List your property free
          </Link>
          <div className="mt-16 md:mt-20">
            <Roofline />
          </div>
        </section>
      </main>

      <HomeFooter />
    </div>
  )
}

import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { formatPrice } from "@/lib/utils/format"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import {
  Accent,
  Eyebrow,
  bodyClass,
  h2Class,
  h3Class,
  primaryButton,
  secondaryButton,
  section,
  sectionInner,
} from "@/components/site/brand"

const reasons = [
  {
    n: "01",
    title: "Verified professionals",
    text: "All lawyers are verified with valid practising certificates.",
  },
  {
    n: "02",
    title: "Transparent pricing",
    text: "Flat-rate fees with no hidden costs or surprises.",
  },
  {
    n: "03",
    title: "Client reviews",
    text: "Reviews from verified clients help you choose.",
  },
]

export default async function LawyersPage() {
  const supabase = await createClient()

  // Get verified lawyers with their profiles
  const { data: lawyers } = await (supabase as any)
    .from('lawyers')
    .select(`
      *,
      profile:profiles!profile_id (
        full_name,
        avatar_url
      ),
      country:countries (
        name,
        currency,
        currency_symbol
      )
    `)
    .eq('verified', true)
    .eq('available', true)
    .order('rating', { ascending: false })
    .limit(20)

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="Conveyancers"
          title={
            <>
              Verified conveyancing <Accent>lawyers.</Accent>
            </>
          }
          text="All lawyers are verified professionals with transparent flat-rate pricing. No hidden fees."
        >
          <Link href="/lawyers/onboarding" className={primaryButton}>
            Join as a conveyancer
          </Link>
        </PageIntro>

        {/* Why use Propzuri lawyers */}
        <section className={section}>
          <div className={sectionInner}>
            <Eyebrow>Why Propzuri lawyers</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Why use Propzuri <Accent>lawyers?</Accent>
            </h2>
            <ol className="mt-10 grid gap-0 md:grid-cols-3 md:gap-10">
              {reasons.map((r) => (
                <li key={r.n} className="border-t border-hairline py-6 md:border-t-2 md:border-navy md:pt-6">
                  <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-brand-700">{r.n}</span>
                  <h3 className={`mt-4 ${h3Class}`}>{r.title}</h3>
                  <p className={`mt-2 ${bodyClass}`}>{r.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Lawyers list */}
        <section className={section}>
          <div className={sectionInner}>
            <Eyebrow>Available now</Eyebrow>
            {lawyers && lawyers.length > 0 ? (
              <>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                  <h2 className={h2Class}>
                    Available <Accent>lawyers.</Accent>
                  </h2>
                  <p className="text-[15px] text-graphite">
                    {lawyers.length} lawyer{lawyers.length === 1 ? '' : 's'} found
                  </p>
                </div>
                <ul className="mt-10 border-t-2 border-navy">
                  {lawyers.map((lawyer: any) => {
                    const currency = lawyer.country?.currency || 'ZAR'
                    const specialization = lawyer.specializations?.[0] || 'Property Conveyancing'

                    return (
                      <li
                        key={lawyer.id}
                        className="grid gap-4 border-b border-hairline py-6 md:grid-cols-[1fr_auto] md:items-end md:gap-10"
                      >
                        <div className="min-w-0">
                          <h3 className="text-[22px] font-semibold tracking-[-0.01em] text-navy">
                            {lawyer.profile?.full_name || 'Unknown'}
                          </h3>
                          <p className="mt-1 text-[16px] text-charcoal">
                            {lawyer.firm_name}
                            {lawyer.verified && <span className="text-brand-700"> · Verified</span>}
                          </p>
                          <p className="mt-3 text-[15px] leading-relaxed text-graphite">
                            {lawyer.city}, {lawyer.country?.name}
                            <span aria-hidden="true"> · </span>
                            {lawyer.years_experience || 0} years
                            <span aria-hidden="true"> · </span>
                            Rating {lawyer.rating || 0} ({lawyer.transactions_completed || 0})
                          </p>
                          <p className="mt-1 text-[15px] text-graphite">
                            Specialisation: <span className="font-medium text-navy">{specialization}</span>
                          </p>
                        </div>
                        <div className="md:text-right">
                          <p className="text-[13px] text-graphite">Buyer fee</p>
                          <p
                            className="text-[24px] font-bold tracking-[-0.02em] text-navy"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatPrice(lawyer.flat_fee_buyer, currency)}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <>
                <h2 className={`mt-4 ${h2Class}`}>
                  No verified lawyers <Accent>available yet.</Accent>
                </h2>
                <p className={`mt-5 max-w-[520px] ${bodyClass}`}>
                  Be the first to join our network of verified property lawyers.
                </p>
                <Link href="/lawyers/onboarding" className={`mt-8 ${primaryButton}`}>
                  Join as a conveyancer
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Call to action */}
        <section className={section}>
          <div className={sectionInner}>
            <Eyebrow>For lawyers</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Are you a property <Accent>lawyer?</Accent>
            </h2>
            <p className={`mt-5 max-w-[560px] ${bodyClass}`}>
              Join Propzuri and handle transfers for buyers and sellers on the platform. Set your own rates and grow your practice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/lawyers/onboarding" className={primaryButton}>
                Apply to join
              </Link>
              <Link href="/lawyers/agreement" className={secondaryButton}>
                Read the partnership agreement
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  )
}

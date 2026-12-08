import Link from "next/link"
import { ArrowRight, Briefcase, CheckCircle, MapPin, Shield, Star } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { formatPrice } from "@/lib/utils/format"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro, greenButtonClass } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"

const reasons = [
  {
    icon: CheckCircle,
    title: "Verified professionals",
    text: "All lawyers are verified with valid practising certificates.",
  },
  {
    icon: Briefcase,
    title: "Transparent pricing",
    text: "Flat-rate fees with no hidden costs or surprises.",
  },
  {
    icon: Star,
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
    <div className="min-h-screen flex flex-col bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="Verified conveyancing lawyers"
        text="All lawyers are verified professionals with transparent flat-rate pricing. No hidden fees."
      >
        <Link href="/lawyers/onboarding" className={greenButtonClass}>
          <Briefcase className="w-4 h-4" />
          Join as a conveyancer
        </Link>
      </PageIntro>

      {/* Why use PropLinka lawyers */}
      <section className="py-14 sm:py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Why use PropLinka lawyers?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border border-stone-200 bg-white p-6">
                <span className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-600" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lawyers list */}
      <section className="py-14 sm:py-16 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {lawyers && lawyers.length > 0 ? (
            <>
              <div className="flex items-end justify-between gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Available lawyers</h2>
                <p className="text-sm text-stone-600">
                  {lawyers.length} lawyer{lawyers.length === 1 ? '' : 's'} found
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {lawyers.map((lawyer: any) => {
                  const currency = lawyer.country?.currency || 'ZAR'
                  const specialization = lawyer.specializations?.[0] || 'Property Conveyancing'

                  return (
                    <div key={lawyer.id} className="rounded-xl border border-stone-200 bg-white p-6">
                      <div className="flex justify-between items-start gap-4">
                        <div className="min-w-0">
                          <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                            <span className="truncate">{lawyer.profile?.full_name || 'Unknown'}</span>
                            {lawyer.verified && <CheckCircle className="h-5 w-5 shrink-0 text-brand-600" />}
                          </h3>
                          <p className="text-sm text-stone-600">{lawyer.firm_name}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-ink">{lawyer.rating || 0}</span>
                          <span className="text-stone-500">({lawyer.transactions_completed || 0})</span>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-stone-700">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-stone-500 mt-0.5 shrink-0" />
                          <span>
                            {lawyer.city}, {lawyer.country?.name}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Briefcase className="h-4 w-4 text-stone-500 mt-0.5 shrink-0" />
                          <span>{lawyer.years_experience || 0} years</span>
                        </div>
                      </div>

                      <p className="mt-4 text-sm">
                        <span className="text-stone-500">Specialisation: </span>
                        <span className="font-medium text-ink">{specialization}</span>
                      </p>

                      <div className="mt-4 pt-4 border-t border-stone-200 flex justify-between items-end">
                        <div>
                          <p className="text-xs text-stone-500">Buyer fee</p>
                          <p className="font-display text-2xl font-bold text-ink tabular-nums">
                            {formatPrice(lawyer.flat_fee_buyer, currency)}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-ink hover:bg-stone-50 transition-colors"
                        >
                          View profile <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 py-16 px-6 text-center">
              <Shield className="h-10 w-10 text-stone-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-ink">No verified lawyers available yet</h3>
              <p className="mt-2 text-stone-600">Be the first to join our network of verified property lawyers.</p>
              <Link href="/lawyers/onboarding" className={`${greenButtonClass} mt-6`}>
                Join as a conveyancer
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Are you a property lawyer?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            Join PropLinka and receive pre-qualified property deals. Set your own rates and grow your practice.
          </p>
          <Link
            href="/lawyers/onboarding"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
          >
            Apply to join <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

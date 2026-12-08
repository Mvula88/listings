import Link from "next/link"
import Image from "next/image"
import { ArrowRight, FileCheck2, MessageSquare, Scale, Tag, Users } from "lucide-react"
import { getFeaturedProperties } from "@/lib/data/properties"
import { withSampleFallback } from "@/lib/data/sample-properties"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { PropertyCard } from "@/components/properties/property-card"
import { HeroSearch } from "@/components/home/hero-search"
import { propertyTypes } from "@/lib/property-types"
import { isFreeLaunch } from "@/lib/settings"

// Only claims that are true today: listings are moderated before they go live,
// buyers message sellers on PropLinka, and lawyers are verified before they can join.
const trustPoints = [
  { icon: FileCheck2, title: "Every listing reviewed", text: "Our team checks each listing before it goes live." },
  { icon: MessageSquare, title: "Talk to the owner directly", text: "Buyers and sellers message each other on PropLinka." },
  { icon: Scale, title: "Verified lawyers", text: "A verified conveyancer handles the contract and transfer." },
]

const steps = [
  {
    title: "List your property",
    text: "Add photos, the price and the details. It takes a few minutes and our team checks it before it goes live.",
  },
  {
    title: "Buyers contact you",
    text: "Interested buyers message you, ask for a viewing or make an offer. You stay in control of the price.",
  },
  {
    title: "A lawyer does the transfer",
    text: "Once you agree a price, a verified conveyancer drafts the contract and registers the transfer.",
  },
]

export default async function HomePage() {
  const [realListings, freeLaunch] = await Promise.all([getFeaturedProperties(8), isFreeLaunch()])
  // Local preview only: sample listings when the database has none
  const { listings, isSample } = withSampleFallback(realListings)

  const faqs = [
    {
      q: "Is it free to list my property?",
      a: freeLaunch
        ? "Yes. Listing is free, and during our launch there is no PropLinka fee when your property sells either. You only pay your own lawyer's conveyancing fees, as in any property sale."
        : "Yes, listing is free. When your property sells, a one-off platform fee is collected by the lawyer at closing. It is far less than an estate agent's commission.",
    },
    {
      q: "Why sell without an estate agent?",
      a: "Agents usually charge 5-6% of the price. On a N$1,000,000 property that is N$50,000-N$60,000. With PropLinka you deal with buyers yourself and keep that money.",
    },
    {
      q: "Who handles the legal side?",
      a: "A verified conveyancing lawyer. Buyer and seller each choose one on PropLinka, and they draft the contract and register the transfer, exactly as in a traditional sale.",
    },
    {
      q: "Does PropLinka inspect the properties?",
      a: "No. Our team reviews every listing, but we don't inspect the property itself. Always view a property before you sign anything or pay.",
    },
    {
      q: "What kind of property can I list?",
      a: "Houses, apartments, townhouses, land and plots, farms and commercial property.",
    },
  ]

  return (
    <div className="min-h-screen bg-page">
      <AuthHeaderServer />

      {/* Hero: kept short so the first row of listings shows without scrolling */}
      <section className="relative overflow-hidden">
        {/* Photo on the right, fading into the page on its left edge */}
        <div className="hidden lg:block absolute top-0 right-0 w-[50%] max-w-[860px] h-[290px]">
          <Image src="/hero-home.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-page to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl pt-6 pb-5 sm:pt-8 sm:pb-6 lg:pt-5 lg:pb-6 lg:min-h-[290px] lg:flex lg:flex-col lg:justify-center">
            {freeLaunch && (
              <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded bg-fresh-300 px-2.5 py-1 text-[13px] font-semibold text-brand-900">
                <Tag className="w-3.5 h-3.5" aria-hidden />
                Launch offer: 100% free
              </p>
            )}
            <h1 className="text-[clamp(2.2rem,10vw,2.6rem)] leading-[1.04] sm:text-[2.9rem] font-bold text-ink">
              Sell your property
              <br />
              <span className="relative inline-block text-brand-600">
                without an agent.
                <svg
                  className="absolute left-[45%] -bottom-2.5 w-[52%] h-3.5 text-brand-600"
                  viewBox="0 0 200 16"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden
                >
                  <path d="M2 13 C 60 3, 140 1, 198 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-[17px] text-ink/85 leading-relaxed">
              Buyers and sellers deal directly, and a verified lawyer handles the transfer. No estate agent, no
              commission.
            </p>
            <Link
              href="/register?type=seller"
              className="mt-2 inline-flex items-center gap-1.5 py-1 text-[15px] font-semibold text-brand-700 hover:text-brand-800"
            >
              Selling? List it free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Phones and tablets: photo under the text, edge to edge */}
          <div className="lg:hidden relative aspect-[5/2] mb-4 -mx-4 sm:-mx-6">
            <Image src="/hero-home.jpg" alt="" fill sizes="100vw" className="object-cover" />
          </div>

          <HeroSearch />
        </div>
      </section>

      {/* Latest properties */}
      <section className="pt-7 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Latest properties</h2>
            {/* Property types, on the same line as the heading on wide screens */}
            <div className="order-3 w-full lg:order-none lg:w-auto lg:flex-1 flex flex-wrap gap-2">
              {propertyTypes.map((t) => (
                <Link
                  key={t.value}
                  href={`/browse?type=${t.value}`}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1 text-sm font-medium text-stone-700 hover:border-brand-600 hover:text-brand-700 transition-colors"
                >
                  {t.label}
                </Link>
              ))}
            </div>
            <Link
              href="/browse"
              className="ml-auto text-brand-600 hover:text-brand-700 font-semibold shrink-0 inline-flex items-center gap-1"
            >
              See all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {listings.map((listing) => (
                <PropertyCard key={listing.id} property={listing as any} showSavings={false} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 py-16 text-center text-stone-500">
              No properties listed yet.{" "}
              <Link href="/register?type=seller" className="font-semibold text-brand-700 hover:text-brand-800">
                Be the first
              </Link>
              .
            </div>
          )}

          {isSample && (
            <p className="mt-4 text-sm text-amber-800">
              Sample listings: shown only on your computer while there are no real listings. Visitors never see these.
            </p>
          )}
        </div>
      </section>

      {/* Why PropLinka: the trust points, now under the listings */}
      <section className="border-t border-stone-200 bg-white">
        <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {trustPoints.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <p className="flex items-center gap-2 font-semibold text-ink leading-tight">
                <Icon className="w-[18px] h-[18px] shrink-0 text-brand-600" strokeWidth={2} aria-hidden />
                {title}
              </p>
              <p className="text-sm text-stone-600 mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Sellers */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Got a property to sell?</h2>
            <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
              A house, a plot, a farm or a shop. List it in a few minutes, talk to buyers yourself and keep the
              agent&apos;s commission.
            </p>
            <Link
              href="/register?type=seller"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
            >
              List my property free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <ul className="space-y-4">
            {[
              { icon: Tag, text: freeLaunch ? "No fees at all during our launch" : "Free to list" },
              { icon: Users, text: "Buyers contact you directly" },
              { icon: Scale, text: "A verified lawyer handles the transfer" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[17px] font-medium">
                <Icon className="w-[18px] h-[18px] shrink-0 text-fresh-300" strokeWidth={2} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">How it works</h2>
            <Link
              href="/how-it-works"
              className="text-brand-600 hover:text-brand-700 font-semibold shrink-0 inline-flex items-center gap-1"
            >
              More detail <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-stone-200 bg-white p-6">
                <span className="font-display text-3xl font-bold text-brand-600">{i + 1}</span>
                <h3 className="mt-2 text-xl font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-stone-600 leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Questions */}
      <section id="help" className="scroll-mt-20 py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight text-center">Questions?</h2>
          <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-ink">
                  {f.q}
                  <span className="text-brand-600 text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-stone-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link href="/faq" className="font-semibold text-brand-700 hover:text-brand-800">
              See all questions
            </Link>
          </p>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

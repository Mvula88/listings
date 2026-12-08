import Link from "next/link"
import { ArrowRight, Check, Tag, X } from "lucide-react"
import { PLATFORM_FEE_TIERS, getPlatformFee } from "@/lib/utils/savings-calculator"
import { isFreeLaunch } from "@/lib/settings"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"

function PlanItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Check className="h-5 w-5 text-brand-600 mt-0.5 flex-shrink-0" strokeWidth={2.25} />
      <span className="text-[15px] text-stone-700">{children}</span>
    </li>
  )
}

export default async function PricingPage() {
  const freeLaunch = await isFreeLaunch()

  const plans = [
    {
      title: "For buyers",
      text: "Find your property",
      price: "FREE",
      unit: "to browse",
      items: [
        "Browse unlimited properties",
        "Direct contact with sellers",
        "Access to verified lawyers",
        "Zero platform fees",
        "Zero upfront costs",
      ],
      cta: { href: "/register?type=buyer", label: "Start browsing" },
    },
    {
      title: "For sellers",
      text: "List and sell your property",
      price: "FREE",
      unit: "to list",
      highlight: true,
      items: [
        "List unlimited properties",
        "Upload unlimited photos",
        "Direct buyer inquiries",
        freeLaunch ? "No platform fee during launch" : "Platform fee paid at closing",
        "Zero upfront costs",
      ],
      cta: { href: "/register?type=seller", label: "List property" },
    },
    {
      title: "For lawyers",
      text: "Offer conveyancing services",
      price: "FREE",
      unit: "leads",
      items: [
        "Get pre-qualified client leads",
        freeLaunch ? "No platform fee to collect during launch" : "Collect platform fee at closing",
        "Set your own conveyancing rates",
        "Verified profile badge",
        "Zero lead acquisition costs",
      ],
      cta: { href: "/lawyers/onboarding", label: "Join as a lawyer" },
    },
  ]

  const comparison: { feature: string; ours: React.ReactNode; theirs: React.ReactNode }[] = [
    {
      feature: "Commission/fees",
      ours: freeLaunch ? "Free during launch" : "Tiered platform fee",
      theirs: "5-6% of sale price",
    },
    {
      feature: "On R1,000,000 property",
      ours: `R${(freeLaunch ? 0 : getPlatformFee(1000000)).toLocaleString("en-US")} + lawyer fee`,
      theirs: "R50,000 - R60,000",
    },
    {
      feature: "On R2,000,000 property",
      ours: `R${(freeLaunch ? 0 : getPlatformFee(2000000)).toLocaleString("en-US")} + lawyer fee`,
      theirs: "R100,000 - R120,000",
    },
    {
      feature: "Direct communication",
      ours: <Check className="h-5 w-5 text-brand-600 inline" />,
      theirs: <X className="h-5 w-5 text-red-600 inline" />,
    },
    {
      feature: "Control over process",
      ours: <Check className="h-5 w-5 text-brand-600 inline" />,
      theirs: <X className="h-5 w-5 text-red-600 inline" />,
    },
    { feature: "Listing duration", ours: "Unlimited", theirs: "Usually 3-6 months" },
    { feature: "Legal services included", ours: "Access to verified lawyers", theirs: "Additional cost" },
  ]

  const faqs = [
    {
      q: "When do I pay the platform fee?",
      a: freeLaunch
        ? "During our launch you pay no platform fee at all. Later, the fee will be collected by your lawyer at closing and included in the settlement statement. You never pay us directly. No upfront fees, no monthly charges."
        : "The platform fee is collected by your lawyer at closing and included in the settlement statement. You never pay us directly. No upfront fees, no monthly charges.",
    },
    {
      q: "What about lawyer fees?",
      a: "Conveyancing lawyer fees are separate and typically range from R15,000-R40,000 depending on property value. These are paid directly to your chosen lawyer. Even with both fees combined, you save 50-70% compared to traditional agent commissions.",
    },
    {
      q: "What if my property doesn't sell?",
      a: "You pay nothing. Your listing remains active until you sell or decide to remove it. No time limits, no upfront fees.",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-page">
      <AuthHeaderServer />

      <PageIntro
        eyebrow={
          freeLaunch ? (
            <>
              <Tag className="w-3.5 h-3.5" aria-hidden />
              Launch offer: 100% free
            </>
          ) : undefined
        }
        title="Simple, transparent pricing"
        text={
          freeLaunch ? (
            <>
              Free to list. Free to browse. Free when your deal closes. While we launch, PropLinka charges no
              platform fee at all. Deals you start during the launch stay free.
            </>
          ) : (
            <>
              Free to list. Free to browse. Only pay when your deal closes. Platform fee collected by lawyer at
              closing, no upfront costs, no percentage commissions.
            </>
          )
        }
      />

      {/* Plans */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.title}
                className={`relative flex flex-col rounded-xl border bg-white p-6 ${
                  plan.highlight ? "border-brand-600 ring-1 ring-brand-600" : "border-stone-200"
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-6 rounded bg-brand-600 px-2 py-0.5 text-[12px] font-semibold text-white">
                    Most popular
                  </span>
                )}
                <h2 className="text-xl font-bold text-ink">{plan.title}</h2>
                <p className="text-sm text-stone-600">{plan.text}</p>
                <p className="mt-4">
                  <span className="font-display text-4xl font-bold text-brand-600">{plan.price}</span>
                  <span className="ml-2 text-stone-600">{plan.unit}</span>
                </p>
                <ul className="mt-5 space-y-3 flex-1">
                  {plan.items.map((item) => (
                    <PlanItem key={item}>{item}</PlanItem>
                  ))}
                </ul>
                <Link
                  href={plan.cta.href}
                  className={`mt-6 block rounded-xl py-3 text-center text-[15px] font-semibold transition-colors ${
                    plan.highlight
                      ? "bg-brand-600 hover:bg-brand-700 text-white"
                      : "border border-stone-300 bg-white hover:bg-stone-50 text-ink"
                  }`}
                >
                  {plan.cta.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fee tiers */}
      <section className="py-14 sm:py-16 bg-white border-y border-stone-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            {freeLaunch ? "Fees after our launch" : "Platform fee structure"}
          </h2>
          <p className="mt-3 text-stone-600">
            {freeLaunch
              ? "Right now you pay none of these. Once PropLinka is established, new deals will pay this one-off fee, collected by the lawyer at closing."
              : "Our platform fee is based on property value, collected by your lawyer at closing."}
          </p>
          {freeLaunch && (
            <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-4 text-brand-900">
              <strong>Launch offer:</strong> no platform fee is charged at the moment. We will announce any change in
              advance, and deals started before then stay free.
            </div>
          )}
          <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-sm text-ink">
                  <th className="p-4 font-semibold">Property value</th>
                  <th className="p-4 font-semibold text-right">Platform fee</th>
                  <th className="p-4 font-semibold text-right">As % of value</th>
                </tr>
              </thead>
              <tbody>
                {PLATFORM_FEE_TIERS.map((tier, index) => (
                  <tr key={index} className="border-b border-stone-200 last:border-0">
                    <td className="p-4 text-stone-700">{tier.label}</td>
                    <td className="p-4 text-right font-display text-lg font-bold text-ink tabular-nums">
                      R{tier.fee.toLocaleString()}
                    </td>
                    <td className="p-4 text-right text-stone-600 tabular-nums">
                      {tier.max === Infinity ? "<0.5%" : `${((tier.fee / tier.max) * 100).toFixed(2)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-stone-500">
            * Platform fee applies to South Africa and Namibia. Additional lawyer conveyancing fees apply (typically
            R15K-R40K depending on property value).
          </p>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Compare with traditional agents</h2>
          <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-sm text-ink">
                  <th className="p-4 text-left font-semibold">Feature</th>
                  <th className="p-4 text-center font-semibold text-brand-700">PropLinka</th>
                  <th className="p-4 text-center font-semibold">Traditional agents</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.feature} className="border-b border-stone-200 last:border-0">
                    <td className="p-4 font-medium text-stone-800">{row.feature}</td>
                    <td className="p-4 text-center font-semibold text-brand-700">{row.ours}</td>
                    <td className="p-4 text-center text-stone-600">{row.theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing questions */}
      <section className="py-14 sm:py-16 bg-white border-t border-stone-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Pricing questions</h2>
          <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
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
          <p className="mt-8">
            <Link href="/faq" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-800">
              See all questions <ArrowRight className="w-4 h-4" />
            </Link>
          </p>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to get started?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            Create a free account to list your property or contact sellers directly.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
          >
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

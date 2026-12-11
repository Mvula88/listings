import Link from "next/link"
import { PLATFORM_FEE_TIERS, getPlatformFee } from "@/lib/utils/savings-calculator"
import { isFreeLaunch } from "@/lib/settings"
import { formatPrice } from "@/lib/utils/format"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import {
  Accent,
  Eyebrow,
  bodyClass,
  container,
  h2Class,
  h3Class,
  panel,
  primaryButton,
  secondaryButton,
  section,
  sectionInner,
  textLink,
} from "@/components/site/brand"

export default async function PricingPage() {
  const freeLaunch = await isFreeLaunch()

  const plans = [
    {
      title: "For buyers",
      text: "Find your property",
      price: "Free",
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
      price: "Free",
      unit: "to list",
      highlight: true,
      items: [
        "List unlimited properties",
        "Upload up to 15 photos",
        "Direct buyer inquiries",
        freeLaunch ? "No platform fee at the moment" : "Platform fee paid at closing",
        "Zero upfront costs",
      ],
      cta: { href: "/register?type=seller", label: "List property" },
    },
    {
      title: "For lawyers",
      text: "Offer conveyancing services",
      price: "Free",
      unit: "leads",
      items: [
        "Receive deals from buyers and sellers on Propzuri",
        freeLaunch ? "No platform fee to collect at the moment" : "Collect platform fee at closing",
        "Set your own conveyancing rates",
        "Verified profile badge",
        "Zero lead acquisition costs",
      ],
      cta: { href: "/lawyers/onboarding", label: "Join as a lawyer" },
    },
  ]

  const comparison: { feature: string; ours: string; theirs: string }[] = [
    {
      feature: "Commission/fees",
      ours: freeLaunch ? "No fee at the moment" : "Tiered platform fee",
      theirs: "5-6% of sale price",
    },
    {
      feature: `On ${formatPrice(1000000, "ZAR")} property`,
      ours: `${formatPrice(freeLaunch ? 0 : getPlatformFee(1000000), "ZAR")} + lawyer fee`,
      theirs: `${formatPrice(50000, "ZAR")} - ${formatPrice(60000, "ZAR")}`,
    },
    {
      feature: `On ${formatPrice(2000000, "ZAR")} property`,
      ours: `${formatPrice(freeLaunch ? 0 : getPlatformFee(2000000), "ZAR")} + lawyer fee`,
      theirs: `${formatPrice(100000, "ZAR")} - ${formatPrice(120000, "ZAR")}`,
    },
    { feature: "Direct communication", ours: "Yes", theirs: "No" },
    { feature: "Control over process", ours: "Yes", theirs: "No" },
    { feature: "Listing duration", ours: "Unlimited", theirs: "Usually 3-6 months" },
    { feature: "Legal services included", ours: "Access to verified lawyers", theirs: "Additional cost" },
  ]

  const faqs = [
    {
      q: "When do I pay the platform fee?",
      a: freeLaunch
        ? "At the moment you pay no platform fee at all. If that changes, the fee will be collected by your lawyer at closing and included in the settlement statement. You never pay us directly. No upfront fees, no monthly charges."
        : "The platform fee is collected by your lawyer at closing and included in the settlement statement. You never pay us directly. No upfront fees, no monthly charges.",
    },
    {
      q: "What about lawyer fees?",
      a: "Conveyancing fees are separate from Propzuri. They depend on the property and the lawyer, and you agree and pay them directly with your chosen conveyancer, as in any property sale.",
    },
    {
      q: "What if my property doesn't sell?",
      a: "You pay nothing. Your listing remains active until you sell or decide to remove it. No time limits, no upfront fees.",
    },
  ]

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <PageIntro
        eyebrow="Pricing"
        title={
          <>
            Simple pricing. <Accent>Free to list.</Accent>
          </>
        }
        text={
          freeLaunch ? (
            <>
              Free to list. Free to browse. Free when your deal closes. Right now Propzuri charges no platform fee at
              all, and deals you start now stay free.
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
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Who pays what</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>
            One platform. <Accent>No commission.</Accent>
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-10">
            {plans.map((plan) => (
              <div key={plan.title} className="flex flex-col border-t-2 border-navy pt-6">
                <h3 className={h3Class}>{plan.title}</h3>
                <p className="mt-1 text-[15px] text-graphite">{plan.text}</p>
                <p className="mt-5 flex items-baseline gap-2">
                  <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-brand-700">
                    {plan.price}
                  </span>
                  <span className="text-[16px] text-graphite">{plan.unit}</span>
                </p>
                <ul className="mt-6 flex-1 border-t border-hairline">
                  {plan.items.map((item) => (
                    <li key={item} className="border-b border-hairline py-3 text-[15px] text-navy">
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.cta.href}
                  className={`mt-6 w-full ${plan.highlight ? primaryButton : secondaryButton}`}
                >
                  {plan.cta.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fee tiers */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>No agent commission</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              {freeLaunch ? (
                <>
                  Fees on <Accent>completed deals.</Accent>
                </>
              ) : (
                <>
                  Platform fee <Accent>structure.</Accent>
                </>
              )}
            </h2>
            <p className={`mt-5 max-w-[460px] ${bodyClass} md:text-[17px]`}>
              {freeLaunch
                ? "Right now you pay none of these. Once Propzuri is established, new deals will pay this one-off fee, collected by the lawyer at closing."
                : "Our platform fee is based on property value, collected by your lawyer at closing."}
            </p>
            {freeLaunch && (
              <p className={`mt-4 max-w-[460px] ${bodyClass}`}>
                <span className="font-semibold text-navy">No platform fee is charged at the moment.</span> We will
                announce any change in advance, and deals started before then stay free.
              </p>
            )}
          </div>
          <div className={panel} style={{ fontVariantNumeric: "tabular-nums" }}>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-navy text-[13px] font-semibold uppercase tracking-[0.1em] text-graphite">
                  <th className="pb-3 pr-2 font-semibold">Property value</th>
                  <th className="pb-3 px-2 text-right font-semibold">Fee</th>
                  <th className="pb-3 pl-2 text-right font-semibold">% of value</th>
                </tr>
              </thead>
              <tbody>
                {PLATFORM_FEE_TIERS.map((tier, index) => (
                  <tr key={index} className="border-b border-dashed border-[#d9d5cc] last:border-0">
                    <td className="py-3 pr-2 text-[15px] text-navy">{tier.label}</td>
                    <td className="py-3 px-2 text-right text-[16px] font-semibold text-navy whitespace-nowrap">
                      {formatPrice(tier.fee, "ZAR")}
                    </td>
                    <td className="py-3 pl-2 text-right text-[15px] text-graphite">
                      {tier.max === Infinity ? "<0.5%" : `${((tier.fee / tier.max) * 100).toFixed(2)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 text-[13px] leading-relaxed text-graphite">
              Platform fee applies to South Africa and Namibia. Additional lawyer conveyancing fees apply (typically{" "}
              {formatPrice(15000, "ZAR")} to {formatPrice(40000, "ZAR")} depending on property value).
            </p>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Compared</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>
            Propzuri or a <Accent>traditional agent.</Accent>
          </h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[340px] text-left" style={{ fontVariantNumeric: "tabular-nums" }}>
              <thead>
                <tr className="border-b-2 border-navy text-[13px] font-semibold uppercase tracking-[0.1em]">
                  <th className="pb-3 pr-3 font-semibold text-graphite">
                    <span className="sr-only">Feature</span>
                  </th>
                  <th className="pb-3 px-3 font-semibold text-brand-700">Propzuri</th>
                  <th className="pb-3 pl-3 font-semibold text-graphite">Traditional agents</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.feature} className="border-b border-hairline align-baseline">
                    <td className="py-4 pr-3 text-[15px] font-semibold text-navy md:text-[16px]">{row.feature}</td>
                    <td className="py-4 px-3 text-[15px] font-semibold text-brand-700 md:text-[16px]">{row.ours}</td>
                    <td className="py-4 pl-3 text-[15px] text-graphite md:text-[16px]">{row.theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing questions */}
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Good to know</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>Pricing questions</h2>
          <dl className="mt-10 grid gap-x-16 md:grid-cols-2">
            {faqs.map((f) => (
              <div key={f.q} className="border-t border-hairline py-6">
                <dt className="text-[18px] font-semibold text-navy">{f.q}</dt>
                <dd className={`mt-2 ${bodyClass}`}>{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            <Link href="/faq" className={`inline-flex min-h-[44px] items-center text-[16px] ${textLink}`}>
              See all questions
            </Link>
          </p>
        </div>
      </section>

      {/* Call to action */}
      <section className={section}>
        <div className={`${container} py-16 text-center md:py-24`}>
          <Eyebrow>Free to list</Eyebrow>
          <h2 className={`mx-auto mt-4 max-w-[760px] ${h2Class}`}>
            Ready to <Accent>get started?</Accent>
          </h2>
          <p className={`mx-auto mt-5 max-w-[520px] ${bodyClass} md:text-[17px]`}>
            Create a free account to list your property or contact sellers directly.
          </p>
          <Link href="/register" className={`mt-8 ${primaryButton}`}>
            Get started free
          </Link>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

import Link from "next/link"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { AnimatedStepsSection } from "@/components/how-it-works/animated-steps"
import { isFreeLaunch } from "@/lib/settings"
import { getPlatformFee } from "@/lib/utils/savings-calculator"
import { formatPrice } from "@/lib/utils/format"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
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
} from "@/components/site/brand"

const detailedSteps = [
  {
    title: "Create your free account",
    text: "Sign up as a buyer, seller or lawyer. It's free to join and browse properties.",
    points: [
      { title: "Buyers", text: "Browse and contact sellers" },
      { title: "Sellers", text: "List properties for free" },
      { title: "Lawyers", text: "Offer conveyancing" },
    ],
  },
  {
    title: "List or search properties",
    text: "Sellers list properties with photos and details. Buyers search and filter to find the right property.",
    points: [
      { title: "Photos and details", text: "Show buyers what you're selling" },
      { title: "Direct contact", text: "No middleman delays" },
      { title: "No time limits", text: "List as long as you need" },
    ],
  },
  {
    title: "Connect directly",
    text: "Buyers and sellers talk through Propzuri's messages. No agents means no delays.",
    points: [
      { title: "Direct messaging", text: "Chat without intermediaries" },
      { title: "Document sharing", text: "Share documents securely" },
    ],
  },
  {
    title: "Choose a conveyancer",
    text: "Select one of our verified lawyers to handle the legal work.",
    points: [
      { title: "Title searches", text: "Property title searches and verification" },
      { title: "Contracts", text: "Contract drafting and legal review" },
      { title: "Transfer", text: "Transfer documents and closing" },
    ],
  },
]

const reasons = ["Free to list", "Talk to buyers and sellers directly", "Verified lawyers handle the transfer"]

export default async function HowItWorksPage() {
  const freeLaunch = await isFreeLaunch()
  // Worked example on a R2M property with a 6% agent commission
  const exampleAgentFee = 120000
  const exampleFee = freeLaunch ? 0 : getPlatformFee(2000000)
  const exampleSavings = exampleAgentFee - exampleFee
  const exampleSavingsPct = Math.round((exampleSavings / exampleAgentFee) * 100)

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <PageIntro
        eyebrow="How it works"
        title={
          <>
            Buy or sell property. <Accent>No agent.</Accent>
          </>
        }
        text="Sell or buy property directly, without an estate agent. A verified lawyer handles the legal side."
      >
        <Link href="/register?type=seller" className={primaryButton}>
          List your property free
        </Link>
        <Link href="/browse" className={secondaryButton}>
          Browse properties
        </Link>
      </PageIntro>

      <AnimatedStepsSection freeLaunch={freeLaunch} />

      {/* Detailed process */}
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Step by step</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>
            Everything you <Accent>need to know.</Accent>
          </h2>

          <ol className="mt-10 border-t-2 border-navy">
            {detailedSteps.map((step, i) => (
              <li
                key={step.title}
                className="grid gap-5 border-b border-hairline py-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
              >
                <div className="flex gap-5">
                  <span className="w-10 shrink-0 text-[20px] font-bold leading-[1.4] text-brand-700">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className={h3Class}>{step.title}</h3>
                    <p className={`mt-2 ${bodyClass}`}>{step.text}</p>
                  </div>
                </div>
                <dl className="pl-[60px] lg:pl-0">
                  {step.points.map((p) => (
                    <div
                      key={p.title}
                      className="flex flex-col gap-0.5 border-t border-hairline py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <dt className="text-[16px] font-semibold text-navy">{p.title}</dt>
                      <dd className="text-[15px] text-graphite sm:text-right">{p.text}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cost comparison */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>The maths</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              See how much <Accent>you save.</Accent>
            </h2>
            <p className={`mt-5 max-w-[460px] ${bodyClass} md:text-[17px]`}>
              Propzuri fees compared with a traditional agent&apos;s commission.
            </p>
          </div>
          <div className={panel} style={{ fontVariantNumeric: "tabular-nums" }}>
            <p className="text-center text-[13px] font-semibold uppercase tracking-[0.2em] text-graphite">
              Example: {formatPrice(2000000, "ZAR")} property
            </p>
            <div className="mt-6 border-t border-dashed border-[#d9d5cc] pt-5">
              <p className="text-[14px] text-graphite">6% of {formatPrice(2000000, "ZAR")}</p>
              <div className="mt-1 flex justify-between gap-4 text-[17px] text-navy">
                <span>Traditional agent commission</span>
                <span className="shrink-0 font-semibold">{formatPrice(exampleAgentFee, "ZAR")}</span>
              </div>
            </div>
            <div className="mt-5 border-t border-dashed border-[#d9d5cc] pt-5">
              <p className="text-[14px] text-graphite">
                {freeLaunch ? "Not charged at the moment" : "Tiered fee, seller only"}
              </p>
              <div className="mt-1 flex justify-between gap-4 text-[17px] text-navy">
                <span>Propzuri platform fee</span>
                <span className="shrink-0 font-semibold">{formatPrice(exampleFee, "ZAR")}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-between gap-4 border-t-[3px] border-double border-navy pt-4 text-[20px] font-bold">
              <span className="text-navy">You save</span>
              <span className="text-brand-700">{formatPrice(exampleSavings, "ZAR")}</span>
            </div>
            <p className="mt-5 text-center text-[13px] text-graphite">
              That&apos;s {exampleSavingsPct}% less in fees. Example only.
            </p>
          </div>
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
          <ul className="mx-auto mt-8 max-w-[420px] border-t border-hairline text-left">
            {reasons.map((text, i) => (
              <li key={text} className="flex items-baseline gap-4 border-b border-hairline py-3">
                <span className="w-6 text-[14px] font-medium text-brand-700">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[16px] font-medium text-navy">{text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className={primaryButton}>
              Create free account
            </Link>
            <Link href="/browse" className={secondaryButton}>
              Browse properties
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

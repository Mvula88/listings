import Link from "next/link"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { AnimatedStepsSection } from "@/components/how-it-works/animated-steps"
import { isFreeLaunch } from "@/lib/settings"
import { getPlatformFee } from "@/lib/utils/savings-calculator"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro, greenButtonClass, outlineButtonClass } from "@/components/layout/page-intro"
import { ArrowRight, CheckCircle, FileCheck, MessageSquare, Search, Shield, UserPlus } from "lucide-react"

const detailedSteps = [
  {
    icon: UserPlus,
    title: "Create your free account",
    text: "Sign up as a buyer, seller or lawyer. It's free to join and browse properties.",
    points: [
      { title: "Buyers", text: "Browse and contact sellers" },
      { title: "Sellers", text: "List properties for free" },
      { title: "Lawyers", text: "Offer conveyancing" },
    ],
  },
  {
    icon: Search,
    title: "List or search properties",
    text: "Sellers list properties with photos and details. Buyers search and filter to find the right property.",
    points: [
      { title: "Photos and details", text: "Show buyers what you're selling" },
      { title: "Direct contact", text: "No middleman delays" },
      { title: "No time limits", text: "List as long as you need" },
    ],
  },
  {
    icon: MessageSquare,
    title: "Connect directly",
    text: "Buyers and sellers talk through PropLinka's messages. No agents means no delays.",
    points: [
      { title: "Direct messaging", text: "Chat without intermediaries" },
      { title: "Document sharing", text: "Share documents securely" },
    ],
  },
  {
    icon: Shield,
    title: "Choose a conveyancer",
    text: "Select one of our verified lawyers to handle the legal work.",
    points: [
      { title: "Title searches", text: "Property title searches and verification" },
      { title: "Contracts", text: "Contract drafting and legal review" },
      { title: "Transfer", text: "Transfer documents and closing" },
    ],
  },
]

export default async function HowItWorksPage() {
  const freeLaunch = await isFreeLaunch()
  // Worked example on a R2M property with a 6% agent commission
  const exampleAgentFee = 120000
  const exampleFee = freeLaunch ? 0 : getPlatformFee(2000000)
  const exampleSavings = exampleAgentFee - exampleFee
  const exampleSavingsPct = Math.round((exampleSavings / exampleAgentFee) * 100)

  return (
    <div className="min-h-screen bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="How PropLinka works"
        text="Sell or buy property directly, without an estate agent. A verified lawyer handles the legal side."
        eyebrow={freeLaunch ? "Launch offer: 100% free" : undefined}
      >
        <Link href="/register?type=seller" className={greenButtonClass}>
          List your property <ArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/browse" className={outlineButtonClass}>
          Browse properties
        </Link>
      </PageIntro>

      <AnimatedStepsSection freeLaunch={freeLaunch} />

      {/* Detailed process */}
      <section className="py-14 sm:py-16 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Step by step</h2>
          <p className="mt-2 text-stone-600">Everything you need to know about using PropLinka.</p>

          <ol className="mt-8 space-y-5">
            {detailedSteps.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-stone-200 bg-white p-6 md:flex md:gap-6">
                <div className="flex items-center gap-3 md:block md:w-40 md:shrink-0">
                  <span className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-brand-600" />
                  </span>
                  <span className="font-display text-3xl font-bold text-brand-600 md:mt-3 md:block">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-4 md:mt-0 flex-1">
                  <h3 className="text-xl font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 text-stone-600 leading-relaxed">{step.text}</p>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                    {step.points.map((p) => (
                      <li key={p.title} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-brand-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-ink">{p.title}</p>
                          <p className="text-sm text-stone-600">{p.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cost comparison */}
      <section className="py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">See how much you save</h2>
          <p className="mt-2 text-stone-600">PropLinka fees compared with a traditional agent&apos;s commission.</p>

          <div className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
            <h3 className="text-lg font-bold text-ink">Example: R2,000,000 property</h3>
            <div className="mt-4 divide-y divide-stone-200">
              <div className="flex justify-between items-center py-4">
                <div>
                  <p className="font-medium text-ink">Traditional agent commission</p>
                  <p className="text-sm text-stone-600">6% of R2,000,000</p>
                </div>
                <span className="font-display text-2xl font-bold text-red-600 tabular-nums">R120,000</span>
              </div>
              <div className="flex justify-between items-center py-4">
                <div>
                  <p className="font-medium text-ink">PropLinka platform fee</p>
                  <p className="text-sm text-stone-600">
                    {freeLaunch ? "Free during our launch" : "Tiered fee, seller only"}
                  </p>
                </div>
                <span className="font-display text-2xl font-bold text-brand-600 tabular-nums">
                  {freeLaunch ? "FREE" : `R${exampleFee.toLocaleString("en-US")}`}
                </span>
              </div>
              <div className="flex justify-between items-center pt-4">
                <div>
                  <p className="font-bold text-ink">You save</p>
                  <p className="text-sm text-stone-600">That&apos;s {exampleSavingsPct}% less in fees</p>
                </div>
                <span className="font-display text-3xl font-bold text-brand-700 tabular-nums">
                  R{exampleSavings.toLocaleString("en-US")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to get started?</h2>
            <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
              Create a free account to list your property or contact sellers directly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
              >
                Create free account <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 hover:bg-white/10 text-white font-semibold px-6 py-3.5"
              >
                Browse properties
              </Link>
            </div>
          </div>
          <ul className="space-y-4">
            {[
              { icon: FileCheck, text: "Free to list" },
              { icon: MessageSquare, text: "Talk to buyers and sellers directly" },
              { icon: Shield, text: "Verified lawyers handle the transfer" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[17px] font-medium">
                <Icon className="w-[18px] h-[18px] shrink-0 text-fresh-300" strokeWidth={2} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

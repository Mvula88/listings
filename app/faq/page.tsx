import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"
import { isFreeLaunch } from "@/lib/settings"

export default async function FAQPage() {
  const freeLaunch = await isFreeLaunch()

  const faqs = [
    {
      category: "General",
      questions: [
        {
          q: "What is PropLinka?",
          a: freeLaunch
            ? "PropLinka is a direct real estate platform that connects buyers and sellers without agent commissions. During our launch it is completely free for buyers and sellers."
            : "PropLinka is a direct real estate platform that connects buyers and sellers without agent commissions. Sellers pay a tiered platform fee (R4,500-R45,000 based on property value) only when the transaction completes successfully. Buyers pay ZERO platform fees."
        },
        {
          q: "Which countries does PropLinka operate in?",
          a: "We currently operate in South Africa and Namibia. We're planning to expand to other African countries soon."
        },
        {
          q: "Is PropLinka really free to use?",
          a: freeLaunch
            ? "Yes. For buyers: absolutely FREE, no platform fees ever. For sellers: during our launch, listing is free and there is no platform fee when your property sells. Deals started during the launch stay free. Once PropLinka is established, new deals will pay a one-off tiered fee (R4,500-R45,000 based on property value), and we will announce this in advance."
            : "For buyers: Absolutely FREE - no platform fees ever! For sellers: FREE to list and market your property. You only pay a tiered platform fee when your property successfully sells (R4,500-R45,000 based on property value - still 80-90% less than traditional agent commissions)."
        }
      ]
    },
    {
      category: "For Buyers",
      questions: [
        {
          q: "How do I contact sellers?",
          a: "Once you create a free account, you can message sellers directly through our platform. Their contact information is also displayed on property listings."
        },
        {
          q: "Can I view properties before buying?",
          a: "Yes! You arrange viewings directly with the seller. Many sellers also provide virtual tours and detailed photos."
        },
        {
          q: "Do I need a lawyer to buy property?",
          a: "Yes, property transfers require legal documentation. You can choose from our verified conveyancing lawyers who offer transparent flat-rate pricing."
        },
        {
          q: "Do buyers pay any fees to PropLinka?",
          a: "No! Buyers pay ZERO platform fees. You only pay the standard conveyancing fees to your lawyer (same as traditional property purchases). PropLinka's platform fee is paid by the seller only."
        }
      ]
    },
    {
      category: "For Sellers",
      questions: [
        {
          q: "How many properties can I list?",
          a: "You can list as many properties as you want, completely free. There are no listing fees or limits."
        },
        {
          q: "How long do listings stay active?",
          a: "Your listings stay active until you sell or manually remove them. Unlike traditional agents, there are no time limits."
        },
        {
          q: "Can I upload photos and videos?",
          a: "Yes! You can upload unlimited photos and include links to virtual tours or video walkthroughs."
        },
        {
          q: "What if I already have an agent?",
          a: "Check your agreement with your agent. If you're not under an exclusive mandate, you can list on PropLinka as well."
        },
        {
          q: "How do I handle offers and negotiations?",
          a: "You communicate directly with buyers through our messaging system or your provided contact details. You have full control over negotiations."
        }
      ]
    },
    {
      category: "Legal & Safety",
      questions: [
        {
          q: "Is it safe to buy/sell without an agent?",
          a: "Yes! The legal process remains the same - you still use a qualified conveyancing attorney to handle all legal aspects and ensure a secure transfer."
        },
        {
          q: "How are lawyers verified?",
          a: "All lawyers on our platform must provide valid practicing certificates and professional indemnity insurance. We verify their credentials before approval."
        },
        {
          q: "What about property inspections?",
          a: "We recommend buyers arrange professional inspections. This is the same process whether you use an agent or not."
        },
        {
          q: "How is payment handled?",
          a: "Property payments are handled by the conveyancing attorney through trust accounts, exactly as with traditional sales. PropLinka never handles property funds."
        }
      ]
    },
    {
      category: "Fees & Payments",
      questions: [
        {
          q: "What fees do sellers pay?",
          a: freeLaunch
            ? "During our launch, nobody pays PropLinka anything: listing is free, and there is no platform fee when your property sells. Deals started during the launch stay free. Once PropLinka is established, new deals will pay a one-off tiered fee (R4,500-R45,000 based on property value), and we will announce this in advance."
            : "Sellers pay a tiered platform fee based on property value: R4,500 (under R500K), R7,500 (R500K-R1M), R9,500 (R1M-R1.5M), R12,500 (R1.5M-R2.5M), R18,000 (R2.5M-R5M), R30,000 (R5M-R10M), or R45,000 (R10M+). This is paid ONLY when the transaction successfully completes."
        },
        {
          q: "Do buyers pay any platform fees?",
          a: "No! Buyers pay ZERO platform fees to PropLinka. You only pay standard conveyancing fees to your lawyer (same as traditional purchases)."
        },
        {
          q: "Are there any other fees?",
          a: "No hidden fees from PropLinka. Both parties pay normal conveyancing fees to their chosen lawyer and any government transfer duties (same as traditional sales)."
        },
        {
          q: "How is the platform fee collected?",
          a: freeLaunch
            ? "During our launch there is no platform fee to collect. After the launch, the fee will be included in the settlement statement and collected by your conveyancing attorney at closing, who remits it to PropLinka within 30 days."
            : "The platform fee is included in the settlement statement and collected by your conveyancing attorney at closing. The attorney then remits it to PropLinka within 30 days."
        },
        {
          q: "What if the sale falls through?",
          a: "You pay nothing. The platform fee is only charged when the property transfer is successfully registered."
        },
        {
          q: "How much do I save compared to traditional agents?",
          a: freeLaunch
            ? "You keep the whole agent commission. Traditional agent commissions are 5-7% (R50,000-R70,000 on a R1M property), and during our launch PropLinka charges nothing."
            : "Massive savings! Traditional agent commissions are 5-7% (R50,000-R70,000 on a R1M property). With PropLinka's tiered fee of R7,500, you save R42,500-R62,500 - that's 85-90% less!"
        }
      ]
    }
  ]

  const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return (
    <div className="min-h-screen flex flex-col bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="Frequently asked questions"
        text="Everything you need to know about buying and selling on PropLinka."
      >
        {faqs.map((category) => (
          <a
            key={category.category}
            href={`#${slug(category.category)}`}
            className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:border-brand-600 hover:text-brand-700 transition-colors"
          >
            {category.category}
          </a>
        ))}
      </PageIntro>

      <section className="py-12 sm:py-16 flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {faqs.map((category) => (
            <div key={category.category} id={slug(category.category)} className="scroll-mt-24">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{category.category}</h2>
              <div className="mt-5 divide-y divide-stone-200 border-y border-stone-200">
                {category.questions.map((item) => (
                  <details key={item.q} className="group py-5">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-ink">
                      {item.q}
                      <span className="text-brand-600 text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="mt-3 text-stone-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Still have questions */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Still have questions?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            Can&apos;t find the answer you&apos;re looking for? Get in touch and we&apos;ll help.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
            >
              Contact us <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 hover:bg-white/10 text-white font-semibold px-6 py-3.5"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

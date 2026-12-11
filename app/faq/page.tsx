import Link from "next/link"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import {
  Accent,
  Eyebrow,
  bodyClass,
  h2Class,
  primaryButton,
  secondaryButton,
  section,
  sectionInner,
  textLink,
} from "@/components/site/brand"
import { isFreeLaunch } from "@/lib/settings"

export default async function FAQPage() {
  const freeLaunch = await isFreeLaunch()

  const faqs = [
    {
      category: "General",
      questions: [
        {
          q: "What is Propzuri?",
          a: freeLaunch
            ? "Propzuri is a direct real estate platform that connects buyers and sellers without agent commissions. Listing is always free, and during our launch there is also no platform fee when a property sells."
            : "Propzuri is a direct real estate platform that connects buyers and sellers without agent commissions. Sellers pay a tiered platform fee (R4,500-R45,000 based on property value) only when the transaction completes successfully. Buyers pay no platform fees."
        },
        {
          q: "Which countries does Propzuri operate in?",
          a: "We currently operate in South Africa and Namibia. We're planning to expand to other African countries soon."
        },
        {
          q: "Is Propzuri really free to use?",
          a: freeLaunch
            ? "Yes. For buyers: free, with no platform fees. For sellers: listing is always free, and during our launch there is no platform fee when your property sells. Deals started during the launch stay free. Once Propzuri is established, new deals will pay a one-off tiered fee (R4,500-R45,000 based on property value), and we will announce this in advance."
            : "For buyers: free, with no platform fees. For sellers: free to list and market your property. You only pay a tiered platform fee when your property successfully sells (R4,500-R45,000 based on property value)."
        }
      ]
    },
    {
      category: "For Buyers",
      questions: [
        {
          q: "How do I contact sellers?",
          a: "Once you create a free account, you can message sellers directly on Propzuri. Phone numbers stay private until both of you agree to share them, for example to arrange a viewing."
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
          q: "Do buyers pay any fees to Propzuri?",
          a: "No. Buyers pay no platform fees. You only pay the standard conveyancing fees to your lawyer (same as traditional property purchases). Propzuri's platform fee is paid by the seller only."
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
          q: "How many photos can I upload?",
          a: "Up to 15 photos per listing. Good, bright photos of every room and the outside help buyers decide to contact you."
        },
        {
          q: "What if I already have an agent?",
          a: "Check your agreement with your agent. If you're not under an exclusive mandate, you can list on Propzuri as well."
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
          q: "How do you keep scams off Propzuri?",
          a: "Before any listing goes live, our team checks the seller's ID and a document that shows they own the property, such as a municipal account or title deed. Sellers acting for someone else add a letter of authority. Listings that pass get a Verified owner badge. We delete the documents after the check."
        },
        {
          q: "How do I pay safely?",
          a: "Never pay a seller or anyone directly, and never pay a deposit to view or hold a property. Money for a property only goes into the conveyancer's trust account after you sign a deed of sale. Confirm that account by phoning the law firm, not from an email or message. If anyone asks you to pay, report them on the listing or in the chat."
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
          a: "Property payments are handled by the conveyancing attorney through trust accounts, exactly as with traditional sales. Propzuri never handles property funds."
        }
      ]
    },
    {
      category: "Fees & Payments",
      questions: [
        {
          q: "What fees do sellers pay?",
          a: freeLaunch
            ? "Listing is always free. During our launch there is also no platform fee when your property sells, so nobody pays Propzuri anything. Deals started during the launch stay free. Once Propzuri is established, new deals will pay a one-off tiered fee (R4,500-R45,000 based on property value), and we will announce this in advance."
            : "Sellers pay a tiered platform fee based on property value: R4,500 (under R500K), R7,500 (R500K-R1M), R9,500 (R1M-R1.5M), R12,500 (R1.5M-R2.5M), R18,000 (R2.5M-R5M), R30,000 (R5M-R10M), or R45,000 (R10M+). This is paid only when the transaction completes."
        },
        {
          q: "Do buyers pay any platform fees?",
          a: "No. Buyers pay no platform fees to Propzuri. You only pay standard conveyancing fees to your lawyer (same as traditional purchases)."
        },
        {
          q: "Are there any other fees?",
          a: "No hidden fees from Propzuri. Both parties pay normal conveyancing fees to their chosen lawyer and any government transfer duties (same as traditional sales)."
        },
        {
          q: "How is the platform fee collected?",
          a: freeLaunch
            ? "During our launch there is no platform fee to collect. After the launch, the fee will be included in the settlement statement and collected by your conveyancing attorney at closing, who remits it to Propzuri within 30 days."
            : "The platform fee is included in the settlement statement and collected by your conveyancing attorney at closing. The attorney then remits it to Propzuri within 30 days."
        },
        {
          q: "What if the sale falls through?",
          a: "You pay nothing. The platform fee is only charged when the property transfer is successfully registered."
        },
        {
          q: "How much do I save compared to traditional agents?",
          a: freeLaunch
            ? "You keep the whole agent commission. Traditional agent commissions are 5-7% (R50,000-R70,000 on a R1M property), and during our launch Propzuri charges nothing."
            : "Traditional agent commissions are usually around 5-7% (R50,000-R70,000 on a R1M property). Propzuri's tiered fee on a R1M property is R7,500."
        }
      ]
    }
  ]

  const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="Questions"
          title={
            <>
              Frequently asked <Accent>questions.</Accent>
            </>
          }
          text="Everything you need to know about buying and selling on Propzuri."
        >
          <nav aria-label="Question topics" className="flex flex-wrap gap-x-6">
            {faqs.map((category) => (
              <a
                key={category.category}
                href={`#${slug(category.category)}`}
                className={`inline-flex min-h-[44px] items-center text-[16px] ${textLink}`}
              >
                {category.category}
              </a>
            ))}
          </nav>
        </PageIntro>

        {faqs.map((category) => (
          <section key={category.category} id={slug(category.category)} className={`${section} scroll-mt-20 md:scroll-mt-24`}>
            <div className={`${sectionInner} grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16`}>
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-700 lg:pt-6">
                {category.category}
              </h2>
              <div className="border-t-2 border-navy">
                {category.questions.map((item) => (
                  <details key={item.q} className="group border-b border-hairline">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-start justify-between gap-6 py-5 text-[18px] font-semibold leading-snug text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <span aria-hidden="true" className="mt-0.5 text-[22px] font-normal leading-none text-brand-700 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className={`-mt-1 pb-6 pr-10 ${bodyClass}`}>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Still have questions */}
        <section className={section}>
          <div className={sectionInner}>
            <Eyebrow>Still unsure?</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Still have <Accent>questions?</Accent>
            </h2>
            <p className={`mt-5 max-w-[520px] ${bodyClass}`}>
              Can&apos;t find the answer you&apos;re looking for? Get in touch and we&apos;ll help.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={primaryButton}>
                Contact us
              </Link>
              <Link href="/how-it-works" className={secondaryButton}>
                How it works
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  )
}

import Link from "next/link"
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
  leadClass,
  primaryButton,
  secondaryButton,
  section,
  sectionInner,
} from "@/components/site/brand"

const pieces = ["Verified property owners", "Serious, real buyers", "Qualified property lawyers"]

const problems = [
  { who: "Owners", text: "were afraid to sell alone because of the legal risk." },
  { who: "Lawyers", text: "were disconnected from real buyers and sellers." },
  { who: "Buyers", text: "were stuck behind gatekeeping and unclear processes." },
]

const solutions = ["Owners list freely", "Buyers connect directly", "Verified conveyancers handle the transfer"]

const dealQualities = ["Transparent", "Secure", "Lawyer-backed", "Digitally tracked"]

const values = [
  { title: "Clarity", text: "Everything is visible, structured and honest." },
  { title: "Control", text: "Owners stay in charge of their price, timeline and decision." },
  { title: "Trust", text: "Lawyers handle what matters most: your legal protection." },
]

const vision = [
  "Selling property is not stressful",
  "Lawyers are easy to reach",
  "Property deals are transparent",
  "Everyone has equal access to safe property transactions",
]

/** Hairline list with small green numbers, as on /sell. */
function NumberedList({ items }: { items: string[] }) {
  return (
    <ul className="border-t-2 border-navy">
      {items.map((item, i) => (
        <li key={item} className="flex items-baseline gap-4 border-b border-hairline py-4">
          <span className="w-6 shrink-0 text-[14px] font-medium text-brand-700">{String(i + 1).padStart(2, "0")}</span>
          <span className="text-[18px] font-semibold tracking-[-0.01em] text-navy md:text-[20px]">{item}</span>
        </li>
      ))}
    </ul>
  )
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <PageIntro
        eyebrow="About us"
        title={
          <>
            About <Accent>Propzuri.</Accent>
          </>
        }
        text="We're not another property platform. Propzuri was built to fix a broken system."
      />

      {/* The problem */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-8 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>Why it matters</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Your home. <Accent>Your equity.</Accent>
            </h2>
          </div>
          <div className="lg:pt-10">
            <p className={leadClass}>
              For too long, property owners have been pushed into expensive agent contracts just to sell their own
              homes, losing control, transparency and a large part of their equity to commissions they didn&apos;t
              choose.
            </p>
            <p className="mt-5 text-[18px] font-semibold text-navy">
              We built Propzuri so owners could sell directly, safely and legally.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>What we&apos;re building</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Three pieces. <Accent>One place.</Accent>
            </h2>
            <p className={`mt-5 max-w-[480px] ${bodyClass} md:text-[17px]`}>
              Our mission is simple: give property owners full control of their sale while making the legal process
              smooth and trustworthy. We bring three pieces of the property puzzle together in one place.
            </p>
          </div>
          <div className="self-center">
            <NumberedList items={pieces} />
            <p className="mt-6 text-[16px] font-semibold text-navy">
              No middlemen. No pressure. No hidden fees. Just clarity, protection and control.
            </p>
          </div>
        </div>
      </section>

      {/* Why we exist */}
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Why we exist</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>
            We saw the problem <Accent>first-hand.</Accent>
          </h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-graphite">Before</h3>
              <dl className="mt-4 border-t-2 border-navy">
                {problems.map((p) => (
                  <div key={p.who} className="border-b border-hairline py-4">
                    <dt className="text-[18px] font-semibold text-navy">{p.who}</dt>
                    <dd className={`mt-1 ${bodyClass}`}>{p.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-graphite">
                So we built a platform where
              </h3>
              <div className="mt-4">
                <NumberedList items={solutions} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What makes us different */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>What makes us different</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Not an <Accent>estate agency.</Accent>
            </h2>
            <p className={`mt-5 max-w-[480px] ${bodyClass} md:text-[17px]`}>
              We don&apos;t take control of your property. We don&apos;t lock you into contracts. We are a legal-first
              property technology platform.
            </p>
          </div>
          <div className="self-center">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-graphite">
              Every deal is designed to be
            </h3>
            <div className="mt-4">
              <NumberedList items={dealQualities} />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className={section}>
        <div className={sectionInner}>
          <Eyebrow>Our values</Eyebrow>
          <h2 className={`mt-4 ${h2Class}`}>
            Three <Accent>principles.</Accent>
          </h2>
          <ol className="mt-10 grid md:grid-cols-3 md:gap-10">
            {values.map((v, i) => (
              <li key={v.title} className="border-t border-hairline py-6 md:border-t-2 md:border-navy">
                <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-brand-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-[20px] font-semibold text-navy">{v.title}</h3>
                <p className={`mt-2 ${bodyClass}`}>{v.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* For lawyers */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16`}>
          <div>
            <Eyebrow>For lawyers</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Real deals, <Accent>no chasing.</Accent>
            </h2>
            <p className={`mt-5 max-w-[560px] ${bodyClass} md:text-[17px]`}>
              Rather than chasing clients, you receive real, ready property transactions through a clean,
              professional platform. You can focus on what you do best: protecting people and closing deals.
            </p>
          </div>
          <div className="lg:text-right">
            <Link href="/lawyers/onboarding" className={primaryButton}>
              Join as a conveyancer
            </Link>
          </div>
        </div>
      </section>

      {/* The future */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow>For the future</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Property that <Accent>empowers people.</Accent>
            </h2>
            <p className={`mt-5 max-w-[480px] ${bodyClass} md:text-[17px]`}>
              Propzuri is not just about selling houses. We are building the infrastructure for trust-based property
              ownership in Africa and beyond. Our vision is a future where:
            </p>
          </div>
          <div className="self-center">
            <NumberedList items={vision} />
            <p className={`mt-6 ${bodyClass}`}>
              Propzuri was built by people who understand property, law and technology, and who believe that
              ownership should empower people, not punish them.
            </p>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className={section}>
        <div className={`${container} py-16 text-center md:py-24`}>
          <Eyebrow>Free to list</Eyebrow>
          <h2 className={`mx-auto mt-4 max-w-[760px] ${h2Class}`}>
            Ready to <Accent>take control?</Accent>
          </h2>
          <p className={`mx-auto mt-5 max-w-[520px] ${bodyClass} md:text-[17px]`}>
            If you believe property ownership should be simpler, safer and fairer, you belong here.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className={primaryButton}>
              Get started free
            </Link>
            <Link href="/contact" className={secondaryButton}>
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}

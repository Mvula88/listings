import Link from "next/link"
import { ArrowRight, Briefcase, CheckCircle, Eye, Home, Scale, ShieldCheck, Sliders, Users } from "lucide-react"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"

const sectionHeading = "text-2xl sm:text-3xl font-bold text-ink tracking-tight"
const container = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
const card = "rounded-xl border border-stone-200 bg-white p-6"

const pieces = [
  { icon: Home, title: "Verified property owners" },
  { icon: Users, title: "Serious, real buyers" },
  { icon: Scale, title: "Qualified property lawyers" },
]

const problems = [
  { who: "Owners", text: "were afraid to sell alone because of the legal risk." },
  { who: "Lawyers", text: "were disconnected from real buyers and sellers." },
  { who: "Buyers", text: "were stuck behind gatekeeping and unclear processes." },
]

const solutions = ["Owners list freely", "Buyers connect directly", "Lawyers protect every deal"]

const dealQualities = [
  { icon: Eye, label: "Transparent" },
  { icon: ShieldCheck, label: "Secure" },
  { icon: Scale, label: "Lawyer-backed" },
  { icon: Sliders, label: "Digitally tracked" },
]

const values = [
  { icon: Eye, title: "Clarity", text: "Everything is visible, structured and honest." },
  { icon: Sliders, title: "Control", text: "Owners stay in charge of their price, timeline and decision." },
  { icon: ShieldCheck, title: "Trust", text: "Lawyers handle what matters most: your legal protection." },
]

const vision = [
  "Selling property is not stressful",
  "Lawyers are easy to reach",
  "Property deals are transparent",
  "Everyone has equal access to safe property transactions",
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="About PropLinka"
        text="We're not another property platform. PropLinka was built to fix a broken system."
      />

      {/* The problem */}
      <section className="py-14 sm:py-16">
        <div className={container}>
          <p className="max-w-3xl text-lg text-stone-600 leading-relaxed">
            For too long, property owners have been pushed into expensive agent contracts just to sell their own
            homes, losing control, transparency and a large part of their equity to commissions they didn&apos;t
            choose.
          </p>
          <p className="mt-6 max-w-3xl text-xl font-semibold text-ink">
            We built PropLinka so owners could sell directly, safely and legally.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-14 sm:py-16 bg-white border-y border-stone-200">
        <div className={container}>
          <h2 className={sectionHeading}>What we&apos;re building</h2>
          <p className="mt-2 max-w-2xl text-stone-600">
            Our mission is simple: give property owners full control of their sale while making the legal process
            smooth and trustworthy. We bring three pieces of the property puzzle together in one place:
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {pieces.map(({ icon: Icon, title }) => (
              <div key={title} className={card}>
                <span className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-600" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
              </div>
            ))}
          </div>
          <p className="mt-8 font-semibold text-ink">
            No middlemen. No pressure. No hidden fees. Just clarity, protection and control.
          </p>
        </div>
      </section>

      {/* Why we exist */}
      <section className="py-14 sm:py-16">
        <div className={container}>
          <h2 className={sectionHeading}>Why we exist</h2>
          <p className="mt-2 text-stone-600">We saw the problem first-hand:</p>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {problems.map((p) => (
              <li key={p.who} className={card}>
                <p className="text-stone-600">
                  <span className="font-semibold text-ink">{p.who}</span> {p.text}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-stone-600">So we built a platform where:</p>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {solutions.map((s) => (
              <li key={s} className="flex items-center gap-2 font-semibold text-ink">
                <CheckCircle className="w-5 h-5 shrink-0 text-brand-600" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What makes us different */}
      <section className="py-14 sm:py-16 bg-white border-y border-stone-200">
        <div className={container}>
          <h2 className={sectionHeading}>What makes us different</h2>
          <div className="mt-6 max-w-3xl space-y-2 text-stone-600">
            <p className="font-semibold text-ink">PropLinka is not an estate agency.</p>
            <p>We don&apos;t take control of your property. We don&apos;t lock you into contracts.</p>
            <p className="font-semibold text-brand-700">We are a legal-first property technology platform.</p>
          </div>
          <p className="mt-8 text-stone-600">Every deal is designed to be:</p>
          <ul className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {dealQualities.map(({ icon: Icon, label }) => (
              <li key={label} className="rounded-xl border border-stone-200 bg-white p-4 flex items-center gap-3">
                <Icon className="w-5 h-5 shrink-0 text-brand-600" />
                <span className="font-medium text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Values */}
      <section className="py-14 sm:py-16">
        <div className={container}>
          <h2 className={sectionHeading}>Our values</h2>
          <p className="mt-2 text-stone-600">At the core of PropLinka are three principles:</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className={card}>
                <span className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-600" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-ink">{title}</h3>
                <p className="mt-2 text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For lawyers */}
      <section className="py-14 sm:py-16 bg-white border-y border-stone-200">
        <div className={`${container} md:flex md:items-center md:justify-between md:gap-10`}>
          <div className="max-w-2xl">
            <h2 className={`${sectionHeading} flex items-center gap-3`}>
              <Briefcase className="w-6 h-6 text-brand-600" />
              For lawyers
            </h2>
            <p className="mt-3 text-stone-600 leading-relaxed">
              Rather than chasing clients, you receive real, ready property transactions through a clean,
              professional platform. You can focus on what you do best: protecting people and closing deals.
            </p>
          </div>
          <Link
            href="/lawyers/onboarding"
            className="mt-6 md:mt-0 inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-6 py-3 text-[15px] font-semibold text-white transition-colors"
          >
            Join as a conveyancer <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* The future */}
      <section className="py-14 sm:py-16">
        <div className={container}>
          <h2 className={sectionHeading}>For the future</h2>
          <p className="mt-2 max-w-2xl text-stone-600">
            PropLinka is not just about selling houses. We are building the infrastructure for trust-based property
            ownership in Africa and beyond. Our vision is a future where:
          </p>
          <ul className="mt-6 grid gap-3 md:grid-cols-2 max-w-3xl">
            {vision.map((v) => (
              <li key={v} className="flex items-center gap-2 text-ink">
                <CheckCircle className="w-5 h-5 shrink-0 text-brand-600" />
                {v}
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-2xl text-stone-600 leading-relaxed">
            PropLinka was built by people who understand property, law and technology, and who believe that
            ownership should empower people, not punish them.
          </p>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-brand-900 text-white">
        <div className={`${container} py-14 sm:py-16`}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to take control?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            If you believe property ownership should be simpler, safer and fairer, you belong here.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
            >
              Get started free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 hover:bg-white/10 text-white font-semibold px-6 py-3.5"
            >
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

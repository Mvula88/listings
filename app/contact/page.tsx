import Link from "next/link"
import { ContactForm } from "@/components/contact/contact-form"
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
  panel,
  primaryButton,
  secondaryButton,
  section,
  sectionInner,
} from "@/components/site/brand"

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <PageIntro
        eyebrow="Contact"
        title={
          <>
            Talk to <Accent>Propzuri.</Accent>
          </>
        }
        text="We're here to help with any questions about buying, selling, or using Propzuri."
      />

      {/* Email and form */}
      <section className={section}>
        <div className={`${sectionInner} grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16`}>
          <div>
            <Eyebrow>Email</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Send us <Accent>a message.</Accent>
            </h2>
            <p className={`mt-5 max-w-[440px] ${bodyClass} md:text-[17px]`}>
              Fill out the form and we&apos;ll get back to you as soon as possible. Or write to us directly.
            </p>
            <dl className="mt-8 max-w-[440px] border-t-2 border-navy">
              <div className="border-b border-hairline py-4">
                <dt className="text-[14px] text-graphite">Email</dt>
                <dd className="mt-1">
                  <a
                    href="mailto:info@propzuri.com"
                    className="inline-flex min-h-[44px] items-center text-[20px] font-semibold text-brand-700 underline-offset-4 hover:underline"
                  >
                    info@propzuri.com
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className={panel}>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Quick answers */}
      <section className={section}>
        <div className={`${container} py-16 text-center md:py-24`}>
          <Eyebrow>Good to know</Eyebrow>
          <h2 className={`mx-auto mt-4 max-w-[760px] ${h2Class}`}>
            Looking for <Accent>quick answers?</Accent>
          </h2>
          <p className={`mx-auto mt-5 max-w-[520px] ${bodyClass} md:text-[17px]`}>
            Check our frequently asked questions for instant help.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/faq" className={primaryButton}>
              See the questions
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

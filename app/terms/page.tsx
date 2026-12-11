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
import { LegalLayout, LegalSection } from "@/components/site/legal"
import { isFreeLaunch } from "@/lib/settings"

const contents = [
  { href: "#terms", label: "Terms of Service" },
  { href: "#privacy", label: "Privacy Policy" },
  { href: "#contact", label: "Contact us" },
]

const feeTiers = [
  ["Properties under R500K:", "R4,500"],
  ["Properties R500K-R1M:", "R7,500"],
  ["Properties R1M-R1.5M:", "R9,500"],
  ["Properties R1.5M-R2.5M:", "R12,500"],
  ["Properties R2.5M-R5M:", "R18,000"],
  ["Properties R5M-R10M:", "R30,000"],
  ["Properties R10M+:", "R45,000"],
]

export default async function TermsPage() {
  const freeLaunch = await isFreeLaunch()
  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="Legal"
          title={
            <>
              Terms of Service & <Accent>Privacy Policy</Accent>
            </>
          }
          text="Everything you need to know about using Propzuri."
        >
          {contents.map((item) => (
            <a key={item.href} href={item.href} className={`inline-flex min-h-[44px] items-center pr-4 text-[16px] ${textLink}`}>
              {item.label}
            </a>
          ))}
        </PageIntro>

        <LegalLayout contents={contents}>
          {/* Terms of Service */}
          <LegalSection id="terms">
            <h2>Terms of Service</h2>
            <p className="text-[14px]">Last updated: January 2025</p>

            <h3>1. Acceptance of Terms</h3>
            <p>
              By accessing and using Propzuri, you accept and agree to be bound by the terms and provision of this agreement.
            </p>

            <h3>2. Use of Service</h3>
            <p>
              Propzuri provides a platform for buyers and sellers to connect directly for real estate transactions.
              Users must provide accurate information and use the service in compliance with all applicable laws.
            </p>

            <h3>3. User Accounts</h3>
            <p>
              You are responsible for maintaining the confidentiality of your account and password. You agree to accept
              responsibility for all activities that occur under your account.
            </p>

            <h3>4. Fees and Payments</h3>
            <p>
              Propzuri charges a <strong>tiered platform fee to sellers only</strong> upon successful completion
              of a property transaction. The fee ranges from R4,500 to R45,000 based on the property value.
              Buyers pay <strong>no platform fees</strong>. The platform fee is collected by the conveyancing
              attorney at closing and remitted to Propzuri within 30 days. This fee is non-refundable once the
              transaction is complete.
            </p>
            {freeLaunch && (
              <p className="border-l-2 border-brand-600 pl-4">
                <strong>Launch period:</strong> while Propzuri is launching, the platform fee is waived and
                no fee is charged on transactions started during this period. The fee structure below will
                apply only to transactions started after Propzuri has announced the end of the launch period
                in advance on this website.
              </p>
            )}
            <p className="font-semibold text-navy">Platform Fee Structure (Seller Only):</p>
            <table className="mt-3 w-full text-[15px] md:text-[16px]" style={{ fontVariantNumeric: "tabular-nums" }}>
              <tbody>
                {feeTiers.map(([label, fee]) => (
                  <tr key={label} className="border-t border-hairline last:border-b">
                    <td className="py-2.5 pr-4">{label}</td>
                    <td className="py-2.5 text-right font-semibold text-navy">{fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>5. Property Listings</h3>
            <p>
              Users listing properties must ensure all information is accurate and they have the legal right to sell
              the property. Before a listing goes live, the seller must give Propzuri a copy of their ID and a document
              that shows the property is owned, and a letter of authority when selling for someone else. We check that
              these match and delete them after the check. This check lowers the risk of fraud but is not a legal title
              search: the conveyancer confirms ownership at the Deeds Office before transfer.
            </p>
            <p>
              Buyers must never pay a seller or anyone else directly. Money for a property is paid only into the
              conveyancer&apos;s trust account. Propzuri never asks for payment to view, reserve or hold a property.
              Listings found to be false or misleading are removed, and the account may be closed.
            </p>

            <h3>6. Limitation of Liability</h3>
            <p>
              Propzuri is not responsible for the accuracy of listings, the outcome of transactions, or any disputes
              between users. We provide the platform but are not party to the transactions.
            </p>
          </LegalSection>

          {/* Privacy Policy */}
          <LegalSection id="privacy">
            <h2>Privacy Policy</h2>
            <p className="text-[14px]">Last updated: January 2025</p>

            <h3>1. Information We Collect</h3>
            <p>
              We collect information you provide directly to us, such as when you create an account, list a property,
              or contact us for support. This includes name, email, phone number, and property details.
            </p>

            <h3>2. How We Use Your Information</h3>
            <p>
              We use the information to provide, maintain, and improve our services, process transactions,
              send notifications, and respond to your requests.
            </p>

            <h3>3. Information Sharing</h3>
            <p>
              We share your information with other users as necessary for property transactions (e.g., buyer
              contact info with sellers). We do not sell your personal information to third parties.
            </p>

            <h3>4. Data Security</h3>
            <p>
              We implement appropriate technical and organizational measures to protect your personal information
              against unauthorized access, alteration, disclosure, or destruction.
            </p>

            <h3>5. Data Retention</h3>
            <p>
              We retain your information for as long as your account is active or as needed to provide services.
              You may request deletion of your account at any time.
            </p>

            <h3>6. Cookies</h3>
            <p>
              We use cookies and similar tracking technologies to track activity on our service and hold certain
              information to improve user experience.
            </p>

            <h3>7. Your Rights</h3>
            <p>
              You have the right to access, update, or delete your personal information. You may also opt-out
              of certain communications from us.
            </p>

            <h3>8. Children&apos;s Privacy</h3>
            <p>
              Our service is not intended for anyone under the age of 18. We do not knowingly collect personal
              information from children under 18.
            </p>
          </LegalSection>

          {/* Contact */}
          <LegalSection id="contact">
            <h2>Contact Us</h2>
            <p>If you have any questions about these Terms of Service or Privacy Policy, please contact us:</p>
            <ul>
              <li>
                Email: <a href="mailto:info@propzuri.com">info@propzuri.com</a>
              </li>
              <li>
                Website: <Link href="/contact">propzuri.com/contact</Link>
              </li>
            </ul>
            <p>
              By using Propzuri, you acknowledge that you have read and understood these Terms of Service
              and Privacy Policy and agree to be bound by them.
            </p>
          </LegalSection>
        </LegalLayout>

        {/* Call to action */}
        <section className={section}>
          <div className={sectionInner}>
            <Eyebrow>Get started</Eyebrow>
            <h2 className={`mt-4 ${h2Class}`}>
              Ready to get <Accent>started?</Accent>
            </h2>
            <p className={`mt-5 max-w-[520px] ${bodyClass}`}>
              Create a free account to list your property or contact sellers directly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={primaryButton}>
                Get started free
              </Link>
              <Link href="/contact" className={secondaryButton}>
                Contact us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  )
}

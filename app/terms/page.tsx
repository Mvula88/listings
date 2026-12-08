import Link from "next/link"
import { ArrowRight, Mail } from "lucide-react"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { isFreeLaunch } from "@/lib/settings"
import { ScrollToTop } from "@/components/ui/scroll-to-top"

export default async function TermsPage() {
  const freeLaunch = await isFreeLaunch()
  return (
    <div className="min-h-screen flex flex-col bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="Terms of Service & Privacy Policy"
        text="Everything you need to know about using PropLinka."
      >
        <a href="#terms" className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:border-brand-600 hover:text-brand-700 transition-colors">Terms of Service</a>
        <a href="#privacy" className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:border-brand-600 hover:text-brand-700 transition-colors">Privacy Policy</a>
        <a href="#contact" className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:border-brand-600 hover:text-brand-700 transition-colors">Contact us</a>
      </PageIntro>

      {/* Content */}
      <section className="py-12 sm:py-16 flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div>
            {/* Terms of Service */}
              <div id="terms" className="mb-16 scroll-mt-24">
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Terms of Service</h2>
                  <p className="mt-1 text-sm text-stone-500">Last updated: January 2025</p>
                </div>

                <div className="mb-6 rounded-xl border border-stone-200 bg-white">
                  <div className="p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">1. Acceptance of Terms</h3>
                      <p className="text-stone-600">
                        By accessing and using PropLinka, you accept and agree to be bound by the terms and provision of this agreement.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">2. Use of Service</h3>
                      <p className="text-stone-600">
                        PropLinka provides a platform for buyers and sellers to connect directly for real estate transactions.
                        Users must provide accurate information and use the service in compliance with all applicable laws.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">3. User Accounts</h3>
                      <p className="text-stone-600">
                        You are responsible for maintaining the confidentiality of your account and password. You agree to accept
                        responsibility for all activities that occur under your account.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">4. Fees and Payments</h3>
                      <p className="text-stone-600 mb-4">
                        PropLinka charges a <strong>tiered platform fee to sellers only</strong> upon successful completion
                        of a property transaction. The fee ranges from R4,500 to R45,000 based on the property value.
                        Buyers pay <strong>ZERO platform fees</strong>. The platform fee is collected by the conveyancing
                        attorney at closing and remitted to PropLinka within 30 days. This fee is non-refundable once the
                        transaction is complete.
                      </p>
                      {freeLaunch && (
                        <div className="bg-green-50 rounded-xl p-4 border border-green-200 mb-4">
                          <p className="text-sm text-green-900">
                            <strong>Launch period:</strong> while PropLinka is launching, the platform fee is waived and
                            no fee is charged on transactions started during this period. The fee structure below will
                            apply only to transactions started after PropLinka has announced the end of the launch period
                            in advance on this website.
                          </p>
                        </div>
                      )}
                      <div className="bg-stone-50 rounded-xl p-4 border border-stone-200">
                        <p className="text-sm font-semibold mb-3">Platform Fee Structure (Seller Only):</p>
                        <ul className="text-sm text-stone-600 space-y-2">
                          <li className="flex justify-between">
                            <span>Properties under R500K:</span>
                            <span className="font-semibold text-ink tabular-nums">R4,500</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R500K-R1M:</span>
                            <span className="font-semibold text-ink tabular-nums">R7,500</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R1M-R1.5M:</span>
                            <span className="font-semibold text-ink tabular-nums">R9,500</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R1.5M-R2.5M:</span>
                            <span className="font-semibold text-ink tabular-nums">R12,500</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R2.5M-R5M:</span>
                            <span className="font-semibold text-ink tabular-nums">R18,000</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R5M-R10M:</span>
                            <span className="font-semibold text-ink tabular-nums">R30,000</span>
                          </li>
                          <li className="flex justify-between">
                            <span>Properties R10M+:</span>
                            <span className="font-semibold text-ink tabular-nums">R45,000</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">5. Property Listings</h3>
                      <p className="text-stone-600">
                        Users listing properties must ensure all information is accurate and they have the legal right to sell
                        the property. PropLinka does not verify property ownership or listing accuracy.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">6. Limitation of Liability</h3>
                      <p className="text-stone-600">
                        PropLinka is not responsible for the accuracy of listings, the outcome of transactions, or any disputes
                        between users. We provide the platform but are not party to the transactions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            {/* Privacy Policy */}
              <div id="privacy" className="mb-16 scroll-mt-24">
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Privacy Policy</h2>
                  <p className="mt-1 text-sm text-stone-500">Last updated: January 2025</p>
                </div>

                <div className="mb-6 rounded-xl border border-stone-200 bg-white">
                  <div className="p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">1. Information We Collect</h3>
                      <p className="text-stone-600">
                        We collect information you provide directly to us, such as when you create an account, list a property,
                        or contact us for support. This includes name, email, phone number, and property details.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">2. How We Use Your Information</h3>
                      <p className="text-stone-600">
                        We use the information to provide, maintain, and improve our services, process transactions,
                        send notifications, and respond to your requests.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">3. Information Sharing</h3>
                      <p className="text-stone-600">
                        We share your information with other users as necessary for property transactions (e.g., buyer
                        contact info with sellers). We do not sell your personal information to third parties.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">4. Data Security</h3>
                      <p className="text-stone-600">
                        We implement appropriate technical and organizational measures to protect your personal information
                        against unauthorized access, alteration, disclosure, or destruction.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">5. Data Retention</h3>
                      <p className="text-stone-600">
                        We retain your information for as long as your account is active or as needed to provide services.
                        You may request deletion of your account at any time.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">6. Cookies</h3>
                      <p className="text-stone-600">
                        We use cookies and similar tracking technologies to track activity on our service and hold certain
                        information to improve user experience.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">7. Your Rights</h3>
                      <p className="text-stone-600">
                        You have the right to access, update, or delete your personal information. You may also opt-out
                        of certain communications from us.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-ink mb-2">8. Children's Privacy</h3>
                      <p className="text-stone-600">
                        Our service is not intended for anyone under the age of 18. We do not knowingly collect personal
                        information from children under 18.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            {/* Contact Section */}
              <div id="contact" className="scroll-mt-24">
                <h2 className="mb-6 text-2xl sm:text-3xl font-bold text-ink tracking-tight">Contact Us</h2>

                <div className="mb-8 rounded-xl border border-stone-200 bg-white">
                  <div className="p-6">
                    <p className="text-stone-600 mb-4">
                      If you have any questions about these Terms of Service or Privacy Policy, please contact us:
                    </p>
                    {/* TODO: replace placeholder contact details (phone, address and @proplinka.com email) */}
                    <ul className="space-y-3 text-stone-600">
                      <li className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-brand-600" />
                        <span>Email: </span>
                        <a href="mailto:legal@proplinka.com" className="text-brand-700 hover:text-brand-800">legal@proplinka.com</a>
                      </li>
                      <li>Phone: +27 21 555 0123</li>
                      <li>Address: 123 Main Road, Sea Point, Cape Town, 8005, South Africa</li>
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-200 bg-stone-50">
                  <div className="p-6">
                    <p className="text-sm text-stone-600">
                      By using PropLinka, you acknowledge that you have read and understood these Terms of Service
                      and Privacy Policy and agree to be bound by them.
                    </p>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to get started?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            Create a free account to list your property or contact sellers directly.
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
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 hover:bg-white/10 text-white font-semibold px-6 py-3.5"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />

      {/* Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}

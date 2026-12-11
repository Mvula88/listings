import Link from 'next/link'
import { AuthHeaderServer } from '@/components/layout/auth-header-server'
import { PageFooter } from '@/components/layout/page-footer'
import { PageIntro } from '@/components/layout/page-intro'
import { Accent, container, primaryButton, secondaryButton, textLink } from '@/components/site/brand'
import { LegalLayout, LegalSection } from '@/components/site/legal'
import { PLATFORM_FEE_TIERS } from '@/lib/utils/savings-calculator'
import { isFreeLaunch } from '@/lib/settings'

const contents = [
  { href: '#section-1', label: 'Purpose' },
  { href: '#section-2', label: 'Platform Fee Structure' },
  { href: '#section-3', label: 'Partner Obligations' },
  { href: '#section-4', label: 'Propzuri Obligations' },
  { href: '#section-5', label: 'Exclusivity and Non-Circumvention' },
  { href: '#section-6', label: 'Territory and Duration' },
  { href: '#section-7', label: 'Audit Rights' },
  { href: '#section-8', label: 'Default and Remedies' },
  { href: '#section-9', label: 'Termination' },
  { href: '#section-10', label: 'Confidentiality' },
  { href: '#section-11', label: 'Independent Contractor' },
  { href: '#section-12', label: 'Governing Law' },
  { href: '#section-13', label: 'Entire Agreement' },
]

export default async function LawyerAgreementPage() {
  const freeLaunch = await isFreeLaunch()
  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="For lawyers"
          title={
            <>
              Lawyer Partnership <Accent>Agreement</Accent>
            </>
          }
          text="Review the terms of partnership with Propzuri"
        >
          <Link href="/lawyers" className={`inline-flex min-h-[44px] items-center text-[16px] ${textLink}`}>
            Back to Lawyers
          </Link>
        </PageIntro>

        <LegalLayout contents={contents}>
          <LegalSection>
            <h2>Propzuri Lawyer Partnership Agreement</h2>
            <p>
              <strong>Effective Date:</strong> Upon acceptance
              <br />
              <strong>Between:</strong> Propzuri (Pty) Ltd (&quot;Propzuri&quot;) and the Lawyer/Conveyancing Firm (&quot;Partner&quot;)
            </p>
          </LegalSection>

          <LegalSection id="section-1">
            <h2>1. Purpose</h2>
            <p>
              This Agreement establishes a partnership between Propzuri and the Partner to provide conveyancing
              services to buyers and sellers using the Propzuri platform. The Partner will receive pre-qualified
              client leads at no cost and will collect platform fees on behalf of Propzuri as part of the
              settlement process.
            </p>
          </LegalSection>

          <LegalSection id="section-2">
            <h2>2. Platform Fee Structure</h2>
            {freeLaunch && (
              <p className="border-l-2 border-brand-600 pl-4">
                <strong>Launch period:</strong> while Propzuri is launching, the platform fee is waived. No fee is
                collected or remitted, and no commission is paid, on deals started during this period. You still
                receive client leads at no cost. The fees below apply only to deals started after Propzuri has
                announced the end of the launch period in advance.
              </p>
            )}
            <p>
              The Partner agrees to collect the following tiered platform fees from clients at closing and include
              them in the settlement statement:
            </p>
            <table className="mt-4 w-full text-[15px] md:text-[16px]" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr className="border-b-2 border-navy">
                  <th className="py-2.5 pr-4 text-left font-semibold text-navy">Property Value</th>
                  <th className="py-2.5 text-right font-semibold text-navy">Platform Fee</th>
                </tr>
              </thead>
              <tbody>
                {PLATFORM_FEE_TIERS.map((tier, index) => (
                  <tr key={index} className="border-b border-hairline">
                    <td className="py-2.5 pr-4">{tier.label}</td>
                    <td className="py-2.5 text-right font-semibold text-navy">R{tier.fee.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </LegalSection>

          <LegalSection id="section-3">
            <h2>3. Partner Obligations</h2>
            <ul>
              <li>
                <strong>Fee Collection:</strong> Partner shall include the applicable platform fee in all
                settlement statements for transactions originating from Propzuri and collect this fee from
                clients at closing.
              </li>
              <li>
                <strong>Fee Remittance:</strong> Partner shall remit all collected platform fees to Propzuri
                within 30 days of transaction closing via bank transfer to the designated account.
              </li>
              <li>
                <strong>Deal Reporting:</strong> Partner shall promptly report all deal closures through the
                Propzuri platform, including settlement reference numbers and confirmation of fee collection.
              </li>
              <li>
                <strong>Monthly Reconciliation:</strong> Partner shall submit monthly reconciliation reports by
                the 5th business day of each month detailing all deals closed and fees collected in the previous
                month.
              </li>
              <li>
                <strong>Documentation:</strong> Partner shall maintain copies of all settlement statements and
                proof of platform fee collection for a minimum of 7 years for audit purposes.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="section-4">
            <h2>4. Propzuri Obligations</h2>
            <ul>
              <li>
                <strong>Lead Generation:</strong> Propzuri shall provide Partner with qualified buyer and
                seller leads at no cost to the Partner.
              </li>
              <li>
                <strong>Platform Access:</strong> Propzuri shall provide Partner with access to the deal
                management dashboard and all necessary tools to manage transactions.
              </li>
              <li>
                <strong>Support:</strong> Propzuri shall provide reasonable technical and customer support to
                assist Partner with platform use and transaction management.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="section-5">
            <h2>5. Exclusivity and Non-Circumvention</h2>
            <p>
              <strong>5.1 Lead Exclusivity:</strong> Partner acknowledges that all leads generated through
              Propzuri are the exclusive property of Propzuri. Partner agrees not to solicit clients directly
              outside the Propzuri platform for similar services.
            </p>
            <p>
              <strong>5.2 Non-Circumvention:</strong> Partner shall not attempt to circumvent the platform fee
              collection or engage in transactions with Propzuri clients outside the platform without written
              consent from Propzuri.
            </p>
          </LegalSection>

          <LegalSection id="section-6">
            <h2>6. Territory and Duration</h2>
            <p>
              <strong>6.1 Territory:</strong> Partner shall be assigned a specific geographic territory as agreed
              upon during onboarding. Propzuri reserves the right to add additional partners in the same
              territory as demand grows.
            </p>
            <p>
              <strong>6.2 Initial Term:</strong> This Agreement shall commence on the Effective Date and continue
              for an initial term of 12 months.
            </p>
            <p>
              <strong>6.3 Renewal:</strong> This Agreement shall automatically renew for successive 12-month
              periods unless either party provides 60 days written notice of non-renewal.
            </p>
          </LegalSection>

          <LegalSection id="section-7">
            <h2>7. Audit Rights</h2>
            <p>
              Propzuri reserves the right to audit Partner&apos;s records related to Propzuri transactions upon
              reasonable notice to verify accurate fee collection and remittance. Partner shall cooperate fully
              with such audits and provide requested documentation within 10 business days.
            </p>
          </LegalSection>

          <LegalSection id="section-8">
            <h2>8. Default and Remedies</h2>
            <p>
              <strong>8.1 Default:</strong> Failure to remit platform fees within 30 days, failure to report deals
              within 7 days of closing, or material breach of any term of this Agreement shall constitute default.
            </p>
            <p>
              <strong>8.2 Cure Period:</strong> Upon written notice of default, Partner shall have 15 days to cure
              the default.
            </p>
            <p>
              <strong>8.3 Termination:</strong> Failure to cure default within the cure period shall entitle
              Propzuri to immediately terminate this Agreement and pursue all available legal remedies.
            </p>
          </LegalSection>

          <LegalSection id="section-9">
            <h2>9. Termination</h2>
            <p>
              Either party may terminate this Agreement for convenience with 60 days written notice. Upon
              termination, Partner shall:
            </p>
            <ul>
              <li>Complete all pending transactions originated through Propzuri</li>
              <li>Remit all outstanding platform fees within 30 days</li>
              <li>Submit final reconciliation report</li>
              <li>Return or destroy all confidential Propzuri materials</li>
            </ul>
          </LegalSection>

          <LegalSection id="section-10">
            <h2>10. Confidentiality</h2>
            <p>
              Partner agrees to maintain the confidentiality of all proprietary information, client data, and
              business practices disclosed by Propzuri and shall not disclose such information to third parties
              without prior written consent.
            </p>
          </LegalSection>

          <LegalSection id="section-11">
            <h2>11. Independent Contractor</h2>
            <p>
              Partner is an independent contractor and not an employee, agent, or joint venturer of Propzuri.
              Partner is solely responsible for all taxes, insurance, and professional licensing requirements.
            </p>
          </LegalSection>

          <LegalSection id="section-12">
            <h2>12. Governing Law</h2>
            <p>
              This Agreement shall be governed by and construed in accordance with the laws of South Africa.
              Any disputes shall be resolved through arbitration in accordance with the Arbitration Act.
            </p>
          </LegalSection>

          <LegalSection id="section-13">
            <h2>13. Entire Agreement</h2>
            <p>
              This Agreement constitutes the entire agreement between the parties and supersedes all prior
              negotiations, representations, and agreements. This Agreement may only be modified by written
              amendment signed by both parties.
            </p>
          </LegalSection>

          <LegalSection>
            <p>
              <strong>ACCEPTANCE:</strong> By completing the lawyer onboarding process and checking the acceptance
              box, Partner acknowledges that they have read, understood, and agree to be bound by all terms and
              conditions of this Agreement.
            </p>
            <p className="text-[15px]">For questions about this agreement, please contact: info@propzuri.com</p>
          </LegalSection>
        </LegalLayout>

        <div className={`${container} pb-16 md:pb-24`}>
          <div className="flex flex-col gap-3 sm:flex-row lg:ml-[calc(220px+4rem)]">
            <Link href="/lawyers/onboarding" className={primaryButton}>
              Proceed to Onboarding
            </Link>
            <Link href="/contact" className={secondaryButton}>
              Have Questions? Contact Us
            </Link>
          </div>
        </div>
      </main>

      <PageFooter />
    </div>
  )
}

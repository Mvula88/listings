import Link from 'next/link'
import { AuthHeaderServer } from '@/components/layout/auth-header-server'
import { PageFooter } from '@/components/layout/page-footer'
import { PageIntro } from '@/components/layout/page-intro'
import { Accent, container, primaryButton, secondaryButton, textLink } from '@/components/site/brand'
import { LegalLayout, LegalSection } from '@/components/site/legal'

const contents = [
  { href: '#section-1', label: 'Purpose' },
  { href: '#section-2', label: 'Partner Obligations' },
  { href: '#section-3', label: 'Propzuri Obligations' },
  { href: '#section-4', label: 'Exclusivity and Non-Circumvention' },
  { href: '#section-5', label: 'Territory and Duration' },
  { href: '#section-6', label: 'Default and Remedies' },
  { href: '#section-7', label: 'Termination' },
  { href: '#section-8', label: 'Confidentiality' },
  { href: '#section-9', label: 'Independent Contractor' },
  { href: '#section-10', label: 'Governing Law' },
  { href: '#section-11', label: 'Entire Agreement' },
]

export default function LawyerAgreementPage() {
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
              services to buyers and sellers using the Propzuri platform. The Partner receives client leads from
              Propzuri at no cost.
            </p>
          </LegalSection>

          <LegalSection id="section-2">
            <h2>2. Partner Obligations</h2>
            <ul>
              <li>
                <strong>Professional Standing:</strong> Partner shall remain admitted and in good standing with the
                relevant law society, and keep its practising and fidelity fund certificates current.
              </li>
              <li>
                <strong>Client Service:</strong> Partner shall respond to clients referred through Propzuri promptly
                and handle their matters professionally.
              </li>
              <li>
                <strong>Deal Reporting:</strong> Partner shall promptly report deal closures through the Propzuri
                platform, including the settlement reference number.
              </li>
              <li>
                <strong>Accurate Profile:</strong> Partner shall keep its fees, contact details and other profile
                information on Propzuri accurate and up to date.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="section-3">
            <h2>3. Propzuri Obligations</h2>
            <ul>
              <li>
                <strong>Lead Generation:</strong> Propzuri shall provide Partner with buyer and seller leads at no
                cost to the Partner.
              </li>
              <li>
                <strong>Platform Access:</strong> Propzuri shall provide Partner with access to the deal management
                dashboard and the tools needed to manage transactions.
              </li>
              <li>
                <strong>Support:</strong> Propzuri shall provide reasonable technical and customer support to assist
                Partner with platform use and transaction management.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="section-4">
            <h2>4. Exclusivity and Non-Circumvention</h2>
            <p>
              <strong>4.1 Lead Exclusivity:</strong> Partner acknowledges that all leads generated through Propzuri
              are the exclusive property of Propzuri. Partner agrees not to solicit clients directly outside the
              Propzuri platform for similar services.
            </p>
            <p>
              <strong>4.2 Non-Circumvention:</strong> Partner shall not engage in transactions with Propzuri clients
              outside the platform without written consent from Propzuri.
            </p>
          </LegalSection>

          <LegalSection id="section-5">
            <h2>5. Territory and Duration</h2>
            <p>
              <strong>5.1 Territory:</strong> Partner shall be assigned a specific geographic territory as agreed
              upon during onboarding. Propzuri reserves the right to add additional partners in the same territory
              as demand grows.
            </p>
            <p>
              <strong>5.2 Initial Term:</strong> This Agreement shall commence on the Effective Date and continue for
              an initial term of 12 months.
            </p>
            <p>
              <strong>5.3 Renewal:</strong> This Agreement shall automatically renew for successive 12-month periods
              unless either party provides 60 days written notice of non-renewal.
            </p>
          </LegalSection>

          <LegalSection id="section-6">
            <h2>6. Default and Remedies</h2>
            <p>
              <strong>6.1 Default:</strong> Failure to report deals within 7 days of closing, or material breach of
              any term of this Agreement, shall constitute default.
            </p>
            <p>
              <strong>6.2 Cure Period:</strong> Upon written notice of default, Partner shall have 15 days to cure the
              default.
            </p>
            <p>
              <strong>6.3 Termination:</strong> Failure to cure default within the cure period shall entitle Propzuri
              to immediately terminate this Agreement and pursue all available legal remedies.
            </p>
          </LegalSection>

          <LegalSection id="section-7">
            <h2>7. Termination</h2>
            <p>
              Either party may terminate this Agreement for convenience with 60 days written notice. Upon
              termination, Partner shall:
            </p>
            <ul>
              <li>Complete all pending transactions originated through Propzuri</li>
              <li>Return or destroy all confidential Propzuri materials</li>
            </ul>
          </LegalSection>

          <LegalSection id="section-8">
            <h2>8. Confidentiality</h2>
            <p>
              Partner agrees to maintain the confidentiality of all proprietary information, client data, and
              business practices disclosed by Propzuri and shall not disclose such information to third parties
              without prior written consent.
            </p>
          </LegalSection>

          <LegalSection id="section-9">
            <h2>9. Independent Contractor</h2>
            <p>
              Partner is an independent contractor and not an employee, agent, or joint venturer of Propzuri.
              Partner is solely responsible for all taxes, insurance, and professional licensing requirements.
            </p>
          </LegalSection>

          <LegalSection id="section-10">
            <h2>10. Governing Law</h2>
            <p>
              This Agreement shall be governed by and construed in accordance with the laws of South Africa.
              Any disputes shall be resolved through arbitration in accordance with the Arbitration Act.
            </p>
          </LegalSection>

          <LegalSection id="section-11">
            <h2>11. Entire Agreement</h2>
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

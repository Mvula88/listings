// Privacy Policy Page

import { Metadata } from 'next'
import { AuthHeaderServer } from '@/components/layout/auth-header-server'
import { PageFooter } from '@/components/layout/page-footer'
import { PageIntro } from '@/components/layout/page-intro'
import { Accent } from '@/components/site/brand'
import { LegalLayout, LegalSection } from '@/components/site/legal'

export const metadata: Metadata = {
  title: 'Privacy Policy | Propzuri',
  description: 'Privacy Policy for Propzuri - Commission-free real estate marketplace',
}

const contents = [
  { href: '#section-1', label: 'Introduction' },
  { href: '#section-2', label: 'Information We Collect' },
  { href: '#section-3', label: 'How We Use Your Information' },
  { href: '#section-4', label: 'How We Share Your Information' },
  { href: '#section-5', label: 'Data Security' },
  { href: '#section-6', label: 'Your Privacy Rights' },
  { href: '#section-7', label: 'Cookies and Tracking' },
  { href: '#section-8', label: 'Data Retention' },
  { href: '#section-9', label: 'International Data Transfers' },
  { href: '#section-10', label: 'Children\'s Privacy' },
  { href: '#section-11', label: 'Changes to This Privacy Policy' },
  { href: '#section-12', label: 'Contact Us' },
  { href: '#section-13', label: 'Compliance' },
]

export default function PrivacyPolicyPage() {
  const lastUpdated = 'December 13, 2026'

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="Legal"
          title={<>Privacy <Accent>Policy</Accent></>}
          text={`Last updated: ${lastUpdated}`}
        />

        <LegalLayout contents={contents}>
          {/* Introduction */}
          <LegalSection id="section-1">
            <h2>1. Introduction</h2>
            <p>
              Welcome to Propzuri ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
            </p>
            <p>
              If you have any questions or concerns about this Privacy Policy or our practices regarding your personal information, please contact us at info@propzuri.com.
            </p>
          </LegalSection>

          {/* Information We Collect */}
          <LegalSection id="section-2">
            <h2>2. Information We Collect</h2>

            <h3>2.1 Personal Information You Provide</h3>
            <p>We collect personal information that you voluntarily provide to us when you:</p>
            <ul>
              <li>Register for an account</li>
              <li>List a property</li>
              <li>Submit an inquiry</li>
              <li>Complete a transaction</li>
              <li>Contact us</li>
            </ul>

            <p>This information may include:</p>
            <ul>
              <li>Name and contact information (email, phone number)</li>
              <li>Account credentials (username, password)</li>
              <li>Property details and images</li>
              <li>
                When you list a property: a copy of your ID and a document that shows the property is owned (such as a
                municipal account, title deed or company papers), and a letter of authority if you sell for someone else
              </li>
              <li>Transaction information</li>
              <li>Payment information</li>
              <li>Communication preferences</li>
            </ul>

            <h3>2.2 Automatically Collected Information</h3>
            <p>We automatically collect certain information when you visit our platform:</p>
            <ul>
              <li>IP address and device information</li>
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>Page views and navigation patterns</li>
              <li>Time spent on pages</li>
              <li>Referral sources</li>
              <li>Cookies and similar technologies</li>
            </ul>
          </LegalSection>

          {/* How We Use Your Information */}
          <LegalSection id="section-3">
            <h2>3. How We Use Your Information</h2>
            <p>We use your personal information for the following purposes:</p>

            <h3>3.1 Platform Operation</h3>
            <ul>
              <li>Create and manage your account</li>
              <li>Process property listings</li>
              <li>Facilitate transactions</li>
              <li>Connect buyers, sellers, and lawyers</li>
              <li>Provide customer support</li>
            </ul>

            <h3>3.2 Communication</h3>
            <ul>
              <li>Send transactional emails (inquiries, transaction updates)</li>
              <li>Send notifications about your account</li>
              <li>Respond to your inquiries</li>
              <li>Send marketing communications (with your consent)</li>
            </ul>

            <h3>3.3 Analytics and Improvements</h3>
            <ul>
              <li>Track property views and engagement</li>
              <li>Analyze platform usage</li>
              <li>Improve our services</li>
              <li>Develop new features</li>
            </ul>

            <h3>3.4 Checking Who Owns a Listed Property</h3>
            <p>
              Before a listing goes live, our team uses your ID and ownership document only to confirm that you own the
              property or may sell it. The documents are kept in private storage that only our review team can open, and
              we delete them as soon as the check is decided. We keep only the outcome: whether ownership was confirmed,
              who checked it, when, and the type of document.
            </p>

            <h3>3.5 Legal and Safety</h3>
            <ul>
              <li>Comply with legal obligations</li>
              <li>Protect against fraud</li>
              <li>Enforce our terms of service</li>
              <li>Protect rights and safety</li>
            </ul>
          </LegalSection>

          {/* Information Sharing */}
          <LegalSection id="section-4">
            <h2>4. How We Share Your Information</h2>
            <p>We may share your information in the following situations:</p>

            <h3>4.1 With Other Users</h3>
            <ul>
              <li>Property listings are publicly visible</li>
              <li>Contact information shared when you submit an inquiry</li>
              <li>Transaction parties (buyer, seller, lawyers) see relevant information</li>
              <li>Reviews and ratings are public</li>
            </ul>

            <h3>4.2 With Service Providers</h3>
            <ul>
              <li>Supabase (database and authentication)</li>
              <li>Resend (email delivery)</li>
              <li>Upstash (rate limiting)</li>
              <li>Sentry (error monitoring)</li>
              <li>Vercel (hosting)</li>
            </ul>

            <h3>4.3 For Legal Reasons</h3>
            <ul>
              <li>When required by law</li>
              <li>To protect our rights</li>
              <li>To prevent fraud</li>
              <li>In connection with business transfers</li>
            </ul>

            <h3>4.4 With Your Consent</h3>
            <p>We may share your information for other purposes with your explicit consent.</p>
          </LegalSection>

          {/* Data Security */}
          <LegalSection id="section-5">
            <h2>5. Data Security</h2>
            <p>
              We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the Internet is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
            </p>
            <p>Security measures include:</p>
            <ul>
              <li>Encryption of data in transit and at rest</li>
              <li>Secure authentication</li>
              <li>Regular security audits</li>
              <li>Access controls and monitoring</li>
              <li>Rate limiting to prevent abuse</li>
            </ul>
          </LegalSection>

          {/* Your Rights */}
          <LegalSection id="section-6">
            <h2>6. Your Privacy Rights</h2>
            <p>Depending on your location, you may have the following rights:</p>
            <ul>
              <li><strong>Access:</strong> Request access to your personal information</li>
              <li><strong>Correction:</strong> Request correction of inaccurate information</li>
              <li><strong>Deletion:</strong> Request deletion of your information</li>
              <li><strong>Portability:</strong> Request a copy of your data</li>
              <li><strong>Objection:</strong> Object to processing of your information</li>
              <li><strong>Restriction:</strong> Request restriction of processing</li>
              <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
            </ul>
            <p>
              To exercise these rights, please contact us at info@propzuri.com.
            </p>
          </LegalSection>

          {/* Cookies */}
          <LegalSection id="section-7">
            <h2>7. Cookies and Tracking</h2>
            <p>
              We use cookies and similar tracking technologies to track activity on our platform and store certain information.
            </p>
            <p>You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our platform.</p>
            <p>For more information, see our <a href="/cookies">Cookie Policy</a>.</p>
          </LegalSection>

          {/* Data Retention */}
          <LegalSection id="section-8">
            <h2>8. Data Retention</h2>
            <p>
              We retain your personal information only for as long as necessary for the purposes set out in this Privacy Policy. We will retain and use your information to:
            </p>
            <ul>
              <li>Fulfill the purposes for which we collected it</li>
              <li>Comply with legal obligations</li>
              <li>Resolve disputes</li>
              <li>Enforce our agreements</li>
            </ul>
            <p>
              When your information is no longer needed, we will securely delete or anonymize it.
            </p>
            <p>
              ID copies and ownership documents sent with a listing are deleted as soon as our team has checked them.
            </p>
          </LegalSection>

          {/* International Transfers */}
          <LegalSection id="section-9">
            <h2>9. International Data Transfers</h2>
            <p>
              Your information may be transferred to and processed in countries other than your own. These countries may have different data protection laws. We ensure appropriate safeguards are in place to protect your information.
            </p>
          </LegalSection>

          {/* Children's Privacy */}
          <LegalSection id="section-10">
            <h2>10. Children's Privacy</h2>
            <p>
              Our platform is not intended for children under 18 years of age. We do not knowingly collect personal information from children. If you are a parent or guardian and believe your child has provided us with personal information, please contact us.
            </p>
          </LegalSection>

          {/* Changes to Policy */}
          <LegalSection id="section-11">
            <h2>11. Changes to This Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
            <p>
              You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.
            </p>
          </LegalSection>

          {/* Contact */}
          <LegalSection id="section-12">
            <h2>12. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <ul>
              <li>Email: info@propzuri.com</li>
              <li>Website: https://propzuri.com/contact</li>
            </ul>
          </LegalSection>

          {/* Compliance */}
          <LegalSection id="section-13">
            <h2>13. Compliance</h2>
            <p>
              We comply with applicable data protection laws, including:
            </p>
            <ul>
              <li>General Data Protection Regulation (GDPR) for EU users</li>
              <li>Protection of Personal Information Act (POPIA) for South African users</li>
              <li>Other applicable local regulations</li>
            </ul>
          </LegalSection>
        </LegalLayout>
      </main>

      <PageFooter />
    </div>
  )
}

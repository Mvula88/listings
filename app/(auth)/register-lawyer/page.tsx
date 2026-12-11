import { Metadata } from 'next'
import { LawyerRegistrationForm } from '@/components/lawyers/lawyer-registration-form'
import Link from 'next/link'
import { Accent, Eyebrow } from '@/components/site/brand'
import { AuthShell, AuthTopBar, authH1, authInlineLink, authSubtitle } from '@/components/auth/auth-shell'

export const metadata: Metadata = {
  title: 'Lawyer Registration | Propzuri',
  description: 'Join Propzuri as a verified conveyancing lawyer and grow your practice',
}

const benefits = [
  {
    title: 'New conveyancing work',
    text: 'When a buyer and seller on Propzuri agree a price, they choose a verified conveyancer from the platform to handle the transfer.',
  },
  {
    title: 'Your own fees',
    text: 'You agree and charge your conveyancing fee directly with your clients, as you do today.',
  },
  {
    title: 'Less admin',
    text: 'Listings, messages, viewings and offers happen on Propzuri. You focus on the legal work.',
  },
]

const requirements = [
  'Valid practicing certificate for conveyancing law',
  'Registered with Law Society of South Africa or Namibia',
  'Professional indemnity insurance',
  'Minimum 2 years experience in property conveyancing',
]

export default function LawyerRegistrationPage() {
  return (
    <AuthShell
      topBar={<AuthTopBar prompt="Have an account?" linkText="Log in" href="/login" />}
      aside={
        <aside className="lg:sticky lg:top-8">
          <div className="rounded-[14px] bg-[#faf9f6] p-7 md:p-8">
            <Eyebrow>Why join Propzuri?</Eyebrow>
            <ul className="mt-5">
              {benefits.map((b) => (
                <li key={b.title} className="border-t border-[#e6e3dd] py-4">
                  <p className="text-[16px] font-semibold text-navy">{b.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-graphite">{b.text}</p>
                </li>
              ))}
            </ul>

          </div>

          <div className="mt-6 px-1">
            <Eyebrow>Requirements</Eyebrow>
            <ol className="mt-4">
              {requirements.map((r, i) => (
                <li key={r} className="flex gap-4 border-t border-hairline py-3 text-[15px] text-charcoal">
                  <span className="w-6 shrink-0 text-[14px] font-medium text-brand-700">{String(i + 1).padStart(2, '0')}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      }
    >
      <Eyebrow>For conveyancers</Eyebrow>
      <h1 className={`mt-3 ${authH1}`}>
        Join Propzuri as a <Accent>lawyer.</Accent>
      </h1>
      <p className={authSubtitle}>
        Fill in your details to get started. We&apos;ll check your credentials and email you once you&apos;re verified.
      </p>

      <div className="mt-8">
        <LawyerRegistrationForm />
      </div>

      <p className="mt-8 border-t border-hairline pt-6 text-[15px] text-graphite">
        Already have an account?{' '}
        <Link href="/login" className={authInlineLink}>
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}

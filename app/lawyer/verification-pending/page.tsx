'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Clock, LogOut, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Accent, Eyebrow, primaryButton, secondaryButton } from '@/components/site/brand'
import { VerificationDocuments } from '@/components/lawyers/verification-documents'

export default function VerificationPendingPage() {
  const [checking, setChecking] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function checkVerificationStatus() {
    setChecking(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?next=/lawyer/verification-pending')
        return
      }
      const { data: lawyer } = await (supabase as any)
        .from('lawyers')
        .select('verified')
        .eq('profile_id', user.id)
        .maybeSingle()
      if (!lawyer) {
        router.push('/lawyers/onboarding')
      } else if (lawyer.verified) {
        toast.success('Your account is verified. Taking you to your dashboard...')
        setTimeout(() => router.push('/dashboard'), 1200)
      } else {
        toast('Still being reviewed. We email you as soon as you are verified.')
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-hairline">
        <div className="mx-auto flex h-14 max-w-[760px] items-center justify-between px-4 md:h-[72px]">
          <Link href="/" aria-label="Propzuri home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/propzuri-logo.svg" alt="Propzuri" className="h-8 w-auto" />
          </Link>
          <button type="button" onClick={handleLogout} className="flex items-center gap-1.5 text-[14px] font-medium text-graphite hover:text-charcoal">
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 py-8 md:py-12">
        <Eyebrow>For conveyancers</Eyebrow>
        <h1 className="mt-3 text-[26px] font-extrabold leading-[1.15] tracking-[-0.015em] text-navy md:text-[32px]">
          Almost there: <Accent>verification.</Accent>
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-graphite md:text-[16px]">
          Your profile is saved. Upload your documents below, then we check your registration with the Law Society.
          This usually takes 1 to 2 working days, and we email you when you&apos;re verified.
        </p>

        <div className="mt-6 rounded-[14px] border border-hairline p-5 md:p-6">
          <VerificationDocuments />
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-[14px] bg-[#faf9f6] p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
          <ol className="space-y-1 text-[14px] text-graphite">
            <li>1. Upload your documents</li>
            <li>2. We verify your registration and documents</li>
            <li>3. You get an email once you&apos;re approved, and clients can choose you</li>
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={checkVerificationStatus} disabled={checking} className={`${primaryButton} disabled:opacity-70`}>
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden />
            {checking ? 'Checking...' : 'Check my status'}
          </button>
          <Link href="/" className={secondaryButton}>
            Back to the homepage
          </Link>
        </div>

        <p className="mt-8 text-[13px] text-graphite">
          Questions? Email{' '}
          <a href="mailto:info@propzuri.com" className="font-semibold text-navy underline underline-offset-4">
            info@propzuri.com
          </a>
        </p>
      </main>
    </div>
  )
}

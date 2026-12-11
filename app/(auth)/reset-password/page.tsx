'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

/** "Forgot password": sends a reset link to the person's email. */
export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expired, setExpired] = useState(false)

  // Arrived here from an old or already-used reset link
  useEffect(() => {
    setExpired(new URLSearchParams(window.location.search).get('link') === 'expired')
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/update-password`,
    })
    setLoading(false)
    // Same message whether or not the email has an account, so the page
    // can't be used to find out who is registered
    if (error && !/rate|limit/i.test(error.message)) setSent(true)
    else if (error) setError('Too many attempts. Please wait a minute and try again.')
    else setSent(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4 text-charcoal">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="Propzuri home" className="mx-auto mb-8 block w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/propzuri-logo.svg" alt="Propzuri" className="h-10 w-auto" />
        </Link>

        <div className="rounded-[16px] border border-hairline p-6 sm:p-8">
          {sent ? (
            <>
              <h1 className="text-[24px] font-extrabold tracking-[-0.015em] text-navy">Check your email</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">
                If an account exists for <span className="font-medium text-charcoal">{email}</span>, we have sent a
                link to choose a new password. It can take a minute to arrive, so check your spam folder too.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-hairline text-[15px] font-medium text-charcoal hover:bg-[#f4f4f4]"
              >
                Back to log in
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-[24px] font-extrabold tracking-[-0.015em] text-navy">Forgot your password?</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">
                Enter the email you signed up with and we will send you a link to choose a new one.
              </p>

              {expired && (
                <p className="mt-4 rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[14px] text-amber-900">
                  That reset link has expired or was already used. Request a new one below.
                </p>
              )}
              {error && (
                <p role="alert" className="mt-4 rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-red-800">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    className="h-11 rounded-[10px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-brand-600 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-70"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
                  Send reset link
                </button>
              </form>

              <p className="mt-6 text-center text-[14px] text-graphite">
                Remembered it?{' '}
                <Link href="/login" className="font-medium text-brand-700 hover:underline">
                  Log in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

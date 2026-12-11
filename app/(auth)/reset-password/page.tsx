'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { primaryButton, secondaryButton } from '@/components/site/brand'
import {
  AuthShell,
  AuthTopBar,
  authErrorBox,
  authH1,
  authInlineLink,
  authInput,
  authLabel,
  authNoticeBox,
  authSubtitle,
} from '@/components/auth/auth-shell'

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
    <AuthShell topBar={<AuthTopBar prompt="Have an account?" linkText="Log in" href="/login" />}>
        <div>
          {sent ? (
            <>
              <h1 className={authH1}>Check your email</h1>
              <p className={authSubtitle}>
                If an account exists for <span className="font-medium text-charcoal">{email}</span>, we have sent a
                link to choose a new password. It can take a minute to arrive, so check your spam folder too.
              </p>
              <Link
                href="/login"
                className={`${secondaryButton} mt-8 w-full`}
              >
                Back to log in
              </Link>
            </>
          ) : (
            <>
              <h1 className={authH1}>Forgot your password?</h1>
              <p className={authSubtitle}>
                Enter the email you signed up with and we will send you a link to choose a new one.
              </p>

              {expired && (
                <p className={`mt-6 ${authNoticeBox}`}>
                  That reset link has expired or was already used. Request a new one below.
                </p>
              )}
              {error && (
                <p role="alert" className={`mt-6 ${authErrorBox}`}>
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className={authLabel}>Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    className={authInput}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`${primaryButton} w-full disabled:opacity-70`}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  Send reset link
                </button>
              </form>

              <p className="mt-8 border-t border-hairline pt-6 text-[15px] text-graphite">
                Remembered it?{' '}
                <Link href="/login" className={authInlineLink}>
                  Log in
                </Link>
              </p>
            </>
          )}
        </div>
    </AuthShell>
  )
}

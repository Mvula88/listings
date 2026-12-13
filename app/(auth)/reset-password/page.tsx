'use client'

import { toast } from 'sonner'
import { showAuthError, linkErrorMessage } from '@/lib/auth/auth-toasts'
import { authErrorCode, isNetworkError } from '@/lib/auth/friendly-error'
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
  authH1,
  authInlineLink,
  authInput,
  authLabel,
  authSubtitle,
} from '@/components/auth/auth-shell'

/** "Forgot password": sends a reset link to the person's email. */
export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  // Arrived here from an old or already-used reset link
  useEffect(() => {
    const message = linkErrorMessage(window.location.search)
    if (message) toast.error(message, { duration: 10000 })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/update-password`,
    })
    setLoading(false)
    // Same message whether or not the email has an account, so the page
    // can't be used to find out who is registered
    const code = authErrorCode(error)
    if (error && (code?.includes('rate_limit') || error.status === 429)) showAuthError(error)
    else if (error && isNetworkError(error)) showAuthError(error)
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

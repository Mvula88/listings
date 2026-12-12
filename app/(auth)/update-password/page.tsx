'use client'

import { friendlyAuthError } from '@/lib/auth/friendly-error'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { primaryButton } from '@/components/site/brand'
import {
  AuthShell,
  AuthTopBar,
  authErrorBox,
  authH1,
  authInput,
  authLabel,
  authSubtitle,
} from '@/components/auth/auth-shell'

const MIN_LENGTH = 8

/**
 * "Choose a new password": the reset email's link signs the person in
 * (app/auth/confirm) and lands here.
 */
export default function UpdatePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [signedIn, setSignedIn] = useState<boolean | null>(null)

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setSignedIn(Boolean(data.user)))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`)
    if (password !== confirm) return setError('The two passwords do not match.')

    setLoading(true)
    const { error } = await createClient().auth.updateUser({ password })
    setLoading(false)
    if (error) return setError(friendlyAuthError(error, 'password'))
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <AuthShell topBar={<AuthTopBar />}>
        <div>
          {signedIn === false ? (
            <>
              <h1 className={authH1}>This link has expired</h1>
              <p className={authSubtitle}>
                Password reset links work once and only for a short time. Request a new one to continue.
              </p>
              <Link
                href="/reset-password"
                className={`${primaryButton} mt-8 w-full`}
              >
                Send a new link
              </Link>
            </>
          ) : (
            <>
              <h1 className={authH1}>Choose a new password</h1>
              <p className={authSubtitle}>
                Use at least {MIN_LENGTH} characters. You will stay logged in on this device.
              </p>

              {error && (
                <p role="alert" className={`mt-6 ${authErrorBox}`}>
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="password" className={authLabel}>New password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading || signedIn === null}
                    className={authInput}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm" className={authLabel}>Repeat new password</Label>
                  <Input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    disabled={loading || signedIn === null}
                    className={authInput}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || signedIn === null}
                  className={`${primaryButton} w-full disabled:opacity-70`}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  Save new password
                </button>
              </form>
            </>
          )}
        </div>
    </AuthShell>
  )
}

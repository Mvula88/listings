'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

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
    if (error) return setError(error.message)
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4 text-charcoal">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="Propzuri home" className="mx-auto mb-8 block w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/propzuri-logo.svg" alt="Propzuri" className="h-10 w-auto" />
        </Link>

        <div className="rounded-[16px] border border-hairline p-6 sm:p-8">
          {signedIn === false ? (
            <>
              <h1 className="text-[24px] font-extrabold tracking-[-0.015em] text-navy">This link has expired</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">
                Password reset links work once and only for a short time. Request a new one to continue.
              </p>
              <Link
                href="/reset-password"
                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-brand-600 text-[15px] font-semibold text-white hover:bg-brand-700"
              >
                Send a new link
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-[24px] font-extrabold tracking-[-0.015em] text-navy">Choose a new password</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">
                Use at least {MIN_LENGTH} characters. You will stay logged in on this device.
              </p>

              {error && (
                <p role="alert" className="mt-4 rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-red-800">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">New password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading || signedIn === null}
                    className="h-11 rounded-[10px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Repeat new password</Label>
                  <Input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    disabled={loading || signedIn === null}
                    className="h-11 rounded-[10px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || signedIn === null}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-brand-600 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-70"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
                  Save new password
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

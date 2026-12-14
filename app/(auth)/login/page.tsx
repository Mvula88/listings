'use client'

import { showAuthError, linkErrorMessage } from '@/lib/auth/auth-toasts'
import { toast } from 'sonner'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { Accent, Eyebrow, primaryButton } from '@/components/site/brand'
import {
  AuthShell,
  AuthSidePanel,
  AuthTopBar,
  authH1,
  authInlineLink,
  authInput,
  authLabel,
  authSubtitle,
} from '@/components/auth/auth-shell'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Arrived from an email link that didn't work
  useEffect(() => {
    const message = linkErrorMessage(window.location.search)
    if (message) toast.error(message, { duration: 10000 })
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      // Check if user is suspended
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_suspended')
          .eq('id', data.user.id)
          .single() as { data: { is_suspended: boolean } | null }

        if (profile?.is_suspended) {
          router.push('/suspended')
          router.refresh()
          return
        }
      }

      // Back to where they were sent from (same-site paths only)
      const next = new URLSearchParams(window.location.search).get('next')
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard')
      router.refresh()
    } catch (error) {
      showAuthError(error, email)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      topBar={<AuthTopBar prompt="New to Propzuri?" linkText="Sign up" href="/register" />}
      aside={<AuthSidePanel />}
    >
      <Eyebrow>Log in</Eyebrow>
      <h1 className={`mt-3 ${authH1}`}>
        Welcome <Accent>back.</Accent>
      </h1>
      <p className={authSubtitle}>Log in to your Propzuri account.</p>

      <form onSubmit={handleLogin} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className={authLabel}>
            Email
          </Label>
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
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <Label htmlFor="password" className={authLabel}>
              Password
            </Label>
            <Link href="/reset-password" className="text-[14px] font-medium text-brand-700 underline-offset-4 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            className={authInput}
          />
        </div>
        <button type="submit" disabled={loading} className={`${primaryButton} w-full disabled:opacity-70`}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Log in
        </button>
      </form>

      <p className="mt-8 border-t border-hairline pt-6 text-[15px] text-graphite">
        Don&apos;t have an account?{' '}
        <Link href="/register" className={authInlineLink}>
          Sign up free
        </Link>
      </p>
    </AuthShell>
  )
}

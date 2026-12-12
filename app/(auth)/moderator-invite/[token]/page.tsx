'use client'

import { friendlyAuthError } from '@/lib/auth/friendly-error'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { Accent, Eyebrow, primaryButton, secondaryButton } from '@/components/site/brand'
import {
  AuthShell,
  AuthTopBar,
  authErrorBox,
  authH1,
  authInlineLink,
  authInput,
  authLabel,
  authSubtitle,
} from '@/components/auth/auth-shell'
import { createClient } from '@/lib/supabase/client'
import { verifyInvitationToken, acceptModeratorInvitation } from '@/lib/actions/admin-moderators'

type Status = 'loading' | 'valid' | 'invalid' | 'accepting' | 'success' | 'error'

export default function ModeratorInvitePage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string
  const supabase = createClient()

  const [status, setStatus] = useState<Status>('loading')
  const [inviteEmail, setInviteEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Form state for registration
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Check if user is already logged in
  const [currentUser, setCurrentUser] = useState<any>(null)

  useEffect(() => {
    async function checkInvitation() {
      // Verify token
      const { valid, email } = await verifyInvitationToken(token)

      if (!valid || !email) {
        setStatus('invalid')
        return
      }

      setInviteEmail(email)

      // Check if user is already logged in
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUser(user)
      }

      setStatus('valid')
    }

    checkInvitation()
  }, [token, supabase.auth])

  const handleRegisterAndAccept = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setStatus('accepting')

    try {
      // Create new user account
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: inviteEmail!,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      })

      if (signUpError) {
        throw new Error(friendlyAuthError(signUpError, 'signup'))
      }

      if (!authData.user) {
        throw new Error('Failed to create account')
      }

      // Wait a moment for the profile trigger to create the profile
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Accept the invitation
      const result = await acceptModeratorInvitation(token, authData.user.id)

      if (!result.success) {
        throw new Error(result.error || 'Failed to accept invitation')
      }

      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setStatus('valid')
    }
  }

  const handleAcceptAsCurrentUser = async () => {
    if (!currentUser) return

    setStatus('accepting')

    try {
      // Check if email matches
      if (currentUser.email !== inviteEmail) {
        throw new Error(`Please sign in with ${inviteEmail} to accept this invitation`)
      }

      // Accept the invitation
      const result = await acceptModeratorInvitation(token, currentUser.id)

      if (!result.success) {
        throw new Error(result.error || 'Failed to accept invitation')
      }

      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setStatus('valid')
    }
  }

  // Loading state
  if (status === 'loading') {
    return (
      <AuthShell topBar={<AuthTopBar />}>
        <div className="flex items-center gap-3 py-12 text-[16px] text-graphite">
          <Loader2 className="h-5 w-5 animate-spin text-brand-700" aria-hidden />
          Verifying invitation...
        </div>
      </AuthShell>
    )
  }

  // Invalid token
  if (status === 'invalid') {
    return (
      <AuthShell topBar={<AuthTopBar />}>
        <Eyebrow>Moderator invitation</Eyebrow>
        <h1 className={`mt-3 ${authH1}`}>Invalid invitation</h1>
        <p className={authSubtitle}>
          This invitation link is invalid or has expired. Please contact the administrator for a new invitation.
        </p>
        <Link href="/" className={`${secondaryButton} mt-8 w-full`}>
          Return Home
        </Link>
      </AuthShell>
    )
  }

  // Success state
  if (status === 'success') {
    return (
      <AuthShell topBar={<AuthTopBar />}>
        <Eyebrow>Moderator invitation</Eyebrow>
        <h1 className={`mt-3 ${authH1}`}>
          Welcome, <Accent>moderator.</Accent>
        </h1>
        <p className={authSubtitle}>
          Your moderator account has been set up successfully. You can now access the moderation dashboard.
        </p>
        <Link href="/moderator-login" className={`${primaryButton} mt-8 w-full`}>
          Go to Moderator Login
        </Link>
      </AuthShell>
    )
  }

  // Valid invitation - show form
  return (
    <AuthShell topBar={<AuthTopBar />}>
      <Eyebrow>Moderator invitation</Eyebrow>
      <h1 className={`mt-3 ${authH1}`}>
        Accept your <Accent>invitation.</Accent>
      </h1>
      <p className={authSubtitle}>You&apos;ve been invited to become a moderator for Propzuri.</p>

      {currentUser ? (
        // Already logged in
        <div className="mt-8 space-y-5">
          {error && (
            <p role="alert" className={authErrorBox}>
              {error}
            </p>
          )}

          <div className="rounded-[10px] border border-hairline px-4 py-3">
            <p className="text-[14px] text-graphite">Signed in as</p>
            <p className="mt-1 break-all text-[16px] font-semibold text-navy">{currentUser.email}</p>
          </div>
          {currentUser.email !== inviteEmail && (
            <p className={authErrorBox}>
              This invitation was sent to {inviteEmail}. Please sign out and sign in with that email.
            </p>
          )}

          <button
            type="button"
            onClick={handleAcceptAsCurrentUser}
            disabled={status === 'accepting' || currentUser.email !== inviteEmail}
            className={`${primaryButton} w-full disabled:opacity-60`}
          >
            {status === 'accepting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Accepting...
              </>
            ) : (
              'Accept Invitation'
            )}
          </button>
        </div>
      ) : (
        // Not logged in - show registration form
        <form onSubmit={handleRegisterAndAccept} className="mt-8 space-y-5">
          {error && (
            <p role="alert" className={authErrorBox}>
              {error}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className={authLabel}>Email</Label>
            <Input
              id="email"
              type="email"
              value={inviteEmail || ''}
              disabled
              className={`${authInput} bg-[#faf9f6] disabled:opacity-100`}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fullName" className={authLabel}>Full Name</Label>
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              disabled={status === 'accepting'}
              className={authInput}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className={authLabel}>Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={status === 'accepting'}
              className={authInput}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className={authLabel}>Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={status === 'accepting'}
              className={authInput}
            />
          </div>

          <button type="submit" disabled={status === 'accepting'} className={`${primaryButton} w-full disabled:opacity-70`}>
            {status === 'accepting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Creating Account...
              </>
            ) : (
              'Create Account & Accept'
            )}
          </button>
          <p className="border-t border-hairline pt-6 text-[15px] text-graphite">
            Already have an account?{' '}
            <Link href={`/login?redirectTo=/moderator-invite/${token}`} className={authInlineLink}>
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}

import { type NextRequest, NextResponse } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { authErrorCode } from '@/lib/auth/friendly-error'

/**
 * Where the links in Propzuri's account emails land (see supabase/email-templates).
 * Checks the one-time token, signs the person in, then sends them on:
 * - sign-up / email change / magic link: to `next` (default: the dashboard)
 * - password reset and invites: to /update-password to choose a password
 * Works even if the link is opened on a different device from the one used to sign up.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')

  // Only allow redirects to pages on this site
  const rawNext = searchParams.get('next') || ''
  const fallback = type === 'recovery' || type === 'invite' ? '/update-password' : '/dashboard'
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : fallback

  const supabase = await createClient()

  let failed = true
  let reason = 'otp_expired'
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    failed = Boolean(error)
    if (error) reason = authErrorCode(error) || reason
  } else if (code) {
    // Links from Supabase's default flow carry a code instead
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    failed = Boolean(error)
    if (error) reason = authErrorCode(error) || reason
  }

  if (failed) {
    // Only the error code travels; the page turns it into our own wording (friendlyAuthError)
    const safeReason = /^[a-z_]+$/.test(reason) ? reason : 'otp_expired'
    const page = type === 'recovery' ? '/reset-password' : '/login'
    return NextResponse.redirect(new URL(`${page}?link=expired&reason=${safeReason}`, origin))
  }

  return NextResponse.redirect(new URL(next, origin))
}

import { type NextRequest, NextResponse } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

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
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    failed = Boolean(error)
  } else if (code) {
    // Links from Supabase's default flow carry a code instead
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    failed = Boolean(error)
  }

  if (failed) {
    const target = type === 'recovery' ? '/reset-password?link=expired' : '/login?link=expired'
    return NextResponse.redirect(new URL(target, origin))
  }

  return NextResponse.redirect(new URL(next, origin))
}

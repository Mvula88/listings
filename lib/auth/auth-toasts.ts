'use client'

import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { authErrorCode, friendlyAuthError } from '@/lib/auth/friendly-error'

/** Ask for a new sign-up confirmation email, with loading and result toasts. */
export async function resendConfirmation(email: string) {
  const id = toast.loading('Sending a new confirmation link...')
  // Same as sign-up: no redirect option, so the link in our email template is used as is
  const { error } = await createClient().auth.resend({ type: 'signup', email })
  if (error) {
    toast.error(friendlyAuthError(error), { id })
  } else {
    toast.success(
      `We've sent a new confirmation link to ${email}. Check your spam folder if it's not in your inbox.`,
      { id, duration: 10000 }
    )
  }
}

/** Show a login, sign-up or password error as a toast; unconfirmed emails get a resend button. */
export function showAuthError(error: unknown, email?: string) {
  if (authErrorCode(error) === 'email_not_confirmed' && email) {
    toast.error(friendlyAuthError(error), {
      duration: 15000,
      action: { label: 'Resend email', onClick: () => resendConfirmation(email) },
    })
    return
  }
  toast.error(friendlyAuthError(error))
}

/** Our own message for a failed email link (?link=expired&reason=<code> from /auth/confirm). */
export function linkErrorMessage(search: string): string | null {
  const params = new URLSearchParams(search)
  if (params.get('link') !== 'expired') return null
  const reason = params.get('reason')
  return friendlyAuthError({ code: reason && /^[a-z_]+$/.test(reason) ? reason : 'otp_expired' })
}

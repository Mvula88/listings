// Plain-language messages for sign-in, sign-up and password errors. The auth service's own
// wording (and anything technical, like database errors) is never shown to people.

type AuthLikeError = { code?: string; message?: string; status?: number }

export type AuthAction = 'login' | 'signup' | 'password'

const GENERIC: Record<AuthAction, string> = {
  login: "We couldn't log you in. Please try again in a moment.",
  signup: "We couldn't create your account. Please try again in a moment.",
  password: "We couldn't change your password. Please try again in a moment.",
}

export function friendlyAuthError(error: unknown, action: AuthAction): string {
  const e = (error && typeof error === 'object' ? error : {}) as AuthLikeError
  const code = String(e.code || '').toLowerCase()
  const msg = String(e.message || '').toLowerCase()
  const has = (...words: string[]) => words.some(w => code.includes(w) || msg.includes(w))

  if (has('invalid_credentials', 'invalid login credentials', 'invalid_grant')) {
    return 'The email or password is not right. Check them and try again, or reset your password.'
  }
  if (has('email_not_confirmed', 'email not confirmed')) {
    return 'Please confirm your email first. Open the link we sent you, then log in.'
  }
  if (has('user_already_exists', 'email_exists', 'already registered', 'already exists')) {
    return 'An account with this email already exists. Log in instead, or reset your password.'
  }
  if (has('weak_password', 'password should be', 'password is too')) {
    return 'Choose a stronger password: at least 8 characters, mixing letters and numbers.'
  }
  if (has('same_password', 'should be different')) {
    return 'Your new password must be different from your current one.'
  }
  if (has('email_address_invalid', 'invalid email', 'unable to validate email', 'email_address_not_authorized')) {
    return 'Please enter a valid email address.'
  }
  if (has('rate_limit', 'rate limit', 'too many', 'over_request', 'over_email_send') || e.status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (has('user_banned', 'banned')) {
    return 'This account is not available. Contact info@propzuri.com for help.'
  }
  if (has('signup_disabled', 'signups not allowed')) {
    return 'New sign-ups are paused for the moment. Please try again later.'
  }
  if (has('session_not_found', 'session_expired', 'auth session missing', 'jwt expired', 'reauthentication')) {
    return 'Your link or session has expired. Please start again.'
  }
  if (has('failed to fetch', 'network', 'load failed')) {
    return 'No connection. Check your internet and try again.'
  }
  return GENERIC[action]
}

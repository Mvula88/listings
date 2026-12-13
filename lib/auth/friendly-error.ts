// Our own wording for sign-in, sign-up and password errors. The auth service's messages are
// never shown: they reveal which provider we use and are not written for our visitors.

type AuthLikeError = { code?: unknown; message?: unknown; status?: unknown; name?: unknown }

export const NETWORK_ERROR = "We couldn't connect. Check your internet connection and try again."
export const GENERIC_ERROR = 'Something went wrong. Please try again.'

const BY_CODE: Record<string, string> = {
  invalid_credentials: 'The email or password is not right. Check them and try again, or reset your password.',
  email_not_confirmed: 'Please confirm your email first. Open the link we sent you, then log in.',
  user_already_exists: 'An account with this email already exists. Log in instead, or reset your password.',
  email_exists: 'An account with this email already exists. Log in instead, or reset your password.',
  weak_password: 'Choose a stronger password: at least 8 characters, mixing letters and numbers.',
  same_password: 'Your new password must be different from your current one.',
  captcha_failed: "We couldn't check that you're a person. Please try again.",
  over_email_send_rate_limit: "We've sent several emails already. Please wait a few minutes before asking for another.",
  over_request_rate_limit: 'Too many attempts. Please wait a few minutes and try again.',
  otp_expired: 'This link has expired or was already used. Please ask for a new one.',
  flow_state_expired: 'This link has expired. Please start again.',
  bad_code_verifier: 'This link must be opened in the same browser you used to ask for it. Please try again.',
  user_banned: 'This account is not available. Contact info@propzuri.com for help.',
  signup_disabled: 'New sign-ups are paused for the moment. Please try again later.',
  session_expired: 'Your session has expired. Please log in again.',
}

// Older responses have no code: match the wording instead
const BY_MESSAGE: [RegExp, string][] = [
  [/invalid login credentials|invalid_grant/i, BY_CODE.invalid_credentials],
  [/email not confirmed/i, BY_CODE.email_not_confirmed],
  [/already registered|already exists/i, BY_CODE.user_already_exists],
  [/password should be|password is too|weak password/i, BY_CODE.weak_password],
  [/should be different/i, BY_CODE.same_password],
  [/captcha/i, BY_CODE.captcha_failed],
  [/email rate limit|for security purposes/i, BY_CODE.over_email_send_rate_limit],
  [/rate limit|too many requests/i, BY_CODE.over_request_rate_limit],
  [/expired|invalid or has expired/i, BY_CODE.otp_expired],
  [/code verifier/i, BY_CODE.bad_code_verifier],
  [/banned/i, BY_CODE.user_banned],
  [/signups? not allowed|signup.*disabled/i, BY_CODE.signup_disabled],
  [/session.*(missing|not found)/i, BY_CODE.session_expired],
  [/invalid email|unable to validate email/i, 'Please enter a valid email address.'],
]

export function isNetworkError(error: unknown): boolean {
  const e = (error && typeof error === 'object' ? error : {}) as AuthLikeError
  const text = `${String(e.name ?? '')} ${String(e.message ?? '')}`
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|AuthRetryableFetchError/i.test(text)
}

/** The code the auth service gave, if any (e.g. 'email_not_confirmed'). */
export function authErrorCode(error: unknown): string | null {
  const code = (error && typeof error === 'object' ? (error as AuthLikeError).code : null)
  if (typeof code === 'string' && code) return code
  const message = error && typeof error === 'object' ? String((error as AuthLikeError).message ?? '') : ''
  if (/email not confirmed/i.test(message)) return 'email_not_confirmed'
  return null
}

export function friendlyAuthError(error: unknown): string {
  if (isNetworkError(error)) return NETWORK_ERROR
  const code = authErrorCode(error)
  if (code && BY_CODE[code]) return BY_CODE[code]
  const message = error && typeof error === 'object' ? String((error as AuthLikeError).message ?? '') : ''
  for (const [pattern, text] of BY_MESSAGE) {
    if (pattern.test(message)) return text
  }
  return GENERIC_ERROR
}

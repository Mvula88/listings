import { friendlyAuthError, isNetworkError, GENERIC_ERROR, NETWORK_ERROR } from '@/lib/auth/friendly-error'

// Turns any error into text that is safe to show on screen. Only messages we wrote ourselves get
// through: errors our code throws with `throw new Error('...')`, and `raise exception` messages
// from our own database functions (code P0001). Login errors use friendlyAuthError. Everything
// else (database, storage, provider errors) shows a generic message, and the raw error is logged
// for debugging.

type ErrorLike = { code?: unknown; message?: unknown; details?: unknown; hint?: unknown; __isAuthError?: unknown; __isStorageError?: unknown; name?: unknown }

export function publicErrorMessage(error: unknown, fallback: string = GENERIC_ERROR): string {
  if (!error) return fallback
  if (typeof error === 'string') {
    // A bare string is something our own code produced
    return error
  }
  if (typeof error !== 'object') return fallback
  const e = error as ErrorLike
  const message = typeof e.message === 'string' ? e.message : ''

  // Login and account errors
  if (e.__isAuthError || /^Auth/.test(String(e.name ?? ''))) {
    return friendlyAuthError(error)
  }

  // Our own database functions: raise exception '...'
  if (e.code === 'P0001' && message) return message

  // Our own code: a plain Error with no database-style fields
  if (
    error instanceof Error &&
    error.constructor === Error &&
    e.code === undefined &&
    e.details === undefined &&
    e.hint === undefined &&
    !e.__isStorageError &&
    message
  ) {
    return message
  }

  if (isNetworkError(error)) return NETWORK_ERROR

  console.error('Hidden error:', error)
  return fallback
}

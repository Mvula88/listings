// Phone numbers and email addresses can't be shared on Propzuri until an offer is
// accepted (chats with conveyancers and staff excepted), and never in listings.
// The database enforces this (migration 20261219000001_block_contact_details);
// these helpers turn its error into a friendly message.

export const CONTACT_BLOCKED_MESSAGE =
  "For your safety, phone numbers and email addresses can't be shared until an offer is accepted. Keep talking here, and report anyone who pushes you to move off Propzuri."

export const LISTING_CONTACT_BLOCKED_MESSAGE =
  "Listings can't include phone numbers or email addresses. Buyers contact you through Propzuri, so your number stays private."

/** The friendly message when the database refused contact details, otherwise null. */
export function contactDetailsError(error: { message?: string } | string | null | undefined): string | null {
  const text = typeof error === 'string' ? error : error?.message
  if (!text) return null
  // The database's own error, or the friendly text an action already turned it into
  if (text.includes('CONTACT_DETAILS_BLOCKED_LISTING') || text === LISTING_CONTACT_BLOCKED_MESSAGE) return LISTING_CONTACT_BLOCKED_MESSAGE
  if (text.includes('CONTACT_DETAILS_BLOCKED') || text === CONTACT_BLOCKED_MESSAGE) return CONTACT_BLOCKED_MESSAGE
  return null
}

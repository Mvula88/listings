// Where each notification type takes the user, shared by the bell menu and the notification
// emails so they always agree. Safe to import from client components (no server-only imports).

/** Which email setting a notification type falls under ('always' = account and listing status emails). */
export type EmailCategory = 'inquiries' | 'messages' | 'transactions' | 'always'

type Data = Record<string, any>

const deal = (d: Data, fallback: string) => (d.transaction_id ? `/transactions/${d.transaction_id}` : fallback)

export const NOTIFICATION_TYPES: Record<string, { category: EmailCategory; button: string; link: (d: Data) => string }> = {
  inquiry: { category: 'inquiries', button: 'Reply to the buyer', link: () => '/messages' },
  message: {
    category: 'messages',
    button: 'Read the message',
    link: (d) => (d.conversation_id ? `/messages?conversation=${encodeURIComponent(d.conversation_id)}` : '/messages'),
  },
  // Offers: the seller receives an offer; the buyer hears back about it.
  offer_received: { category: 'transactions', button: 'View the offer', link: () => '/offers?tab=received' },
  offer_accepted: { category: 'transactions', button: 'Choose your lawyer', link: (d) => deal(d, '/offers?tab=made') },
  offer_rejected: { category: 'transactions', button: 'View your offers', link: () => '/offers?tab=made' },
  offer_countered: { category: 'transactions', button: 'View the counter offer', link: () => '/offers?tab=made' },
  counter_offer_accepted: { category: 'transactions', button: 'View the deal', link: (d) => deal(d, '/offers?tab=received') },
  // Viewings: the seller receives a request; the buyer hears it was confirmed. A cancellation can go
  // either way, so it carries the recipient's side in data.tab when known.
  viewing_requested: { category: 'transactions', button: 'View the request', link: () => '/viewings?tab=seller' },
  viewing_confirmed: { category: 'transactions', button: 'View the viewing', link: () => '/viewings?tab=buyer' },
  viewing_cancelled: {
    category: 'transactions',
    button: 'View your viewings',
    link: (d) => (d.tab === 'seller' || d.tab === 'buyer' ? `/viewings?tab=${d.tab}` : '/viewings'),
  },
  transaction: { category: 'transactions', button: 'View the deal', link: (d) => deal(d, '/transactions') },
  lawyer_deal_assigned: { category: 'transactions', button: 'View the deal', link: (d) => (d.transaction_id ? `/lawyer-deals/${d.transaction_id}` : '/lawyer-deals') },
  payment: { category: 'transactions', button: 'View your rewards', link: () => '/rewards' },
  property_approved: { category: 'always', button: 'See your listing', link: (d) => (d.property_id ? `/properties/${d.property_id}` : '/properties') },
  property_rejected: { category: 'always', button: 'Update your listing', link: (d) => (d.property_id ? `/properties/${d.property_id}/edit` : '/properties') },
  property_flagged: { category: 'always', button: 'View your listings', link: () => '/properties' },
  featured_expired: { category: 'always', button: 'View your listings', link: () => '/properties' },
  fee_remittance_reminder: { category: 'always', button: 'View fees', link: () => '/lawyer-deals/remit-fees' },
  remittance_overdue: { category: 'always', button: 'View fees', link: () => '/lawyer-deals/remit-fees' },
  ownership_check: { category: 'always', button: 'Open your listing', link: (d) => (d.property_id ? `/properties/${d.property_id}/ownership` : '/properties') },
  system: { category: 'always', button: 'Open Propzuri', link: () => '/dashboard' },
}

/** The in-site path a notification opens. Unknown types fall back to the dashboard. */
export function notificationLink(type: string, data?: Data | null): string {
  return (NOTIFICATION_TYPES[type] ?? NOTIFICATION_TYPES.system).link(data || {})
}

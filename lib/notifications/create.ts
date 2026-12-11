import { createServiceClient } from '@/lib/supabase/server'
import { emailCategory, renderNotificationEmail, sendNotificationEmail } from '@/lib/email/notification-email'

// Creates a bell notification and emails it, NamBuyer-style.
//
// Deliberately NOT a 'use server' file: server actions are callable from any
// browser with any arguments, and this function emails arbitrary text to any
// user. It must only be called from trusted server code (lib/actions/*).

export type NotificationType =
  | 'inquiry'
  | 'message'
  | 'property_approved'
  | 'property_rejected'
  | 'property_flagged'
  | 'payment'
  | 'featured_expired'
  | 'system'
  | 'ownership_check'
  | 'lawyer_deal_assigned'
  | 'fee_remittance_reminder'
  | 'remittance_overdue'
  | 'transaction'
  | 'offer_received'
  | 'offer_accepted'
  | 'offer_rejected'
  | 'offer_countered'
  | 'counter_offer_accepted'
  | 'viewing_requested'
  | 'viewing_confirmed'
  | 'viewing_cancelled'

interface CreateNotificationData {
  userId: string
  type: NotificationType
  title: string
  message: string
  data?: Record<string, any>
}

// At most one email per conversation in this window, so a chat doesn't flood the inbox
const MESSAGE_EMAIL_WINDOW_MINUTES = 15

export async function createNotification(input: CreateNotificationData): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createServiceClient()

    const { error } = await (supabase.from('notifications') as any).insert({
      user_id: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      data: input.data || {},
      read: false,
    })
    if (error) {
      console.error('Error creating notification:', error)
      return { success: false, error: 'Failed to create notification' }
    }

    // Email is best-effort: a failed email never fails the action
    try {
      await emailNotification(supabase, input)
    } catch (emailError) {
      console.error('Notification email failed:', emailError)
    }

    return { success: true }
  } catch (error) {
    console.error('Create notification error:', error)
    return { success: false, error: 'Failed to create notification' }
  }
}

async function emailNotification(supabase: ReturnType<typeof createServiceClient>, input: CreateNotificationData) {
  if (!process.env.RESEND_API_KEY) return

  const [{ data: contact }, { data: profile }, { data: prefs }] = await Promise.all([
    (supabase.from('profile_contacts') as any).select('email').eq('user_id', input.userId).maybeSingle(),
    (supabase.from('profiles') as any).select('full_name, is_deleted, is_suspended').eq('id', input.userId).maybeSingle(),
    (supabase.from('notification_preferences') as any)
      .select('email_inquiries, email_messages, email_transactions')
      .eq('user_id', input.userId)
      .maybeSingle(),
  ])

  const to: string | undefined = contact?.email
  if (!to || profile?.is_deleted || profile?.is_suspended) return

  // Respect the person's email settings (no saved settings = everything on)
  const category = emailCategory(input.type)
  if (category === 'inquiries' && prefs?.email_inquiries === false) return
  if (category === 'messages' && prefs?.email_messages === false) return
  if (category === 'transactions' && prefs?.email_transactions === false) return

  if (input.type === 'message' && input.data?.conversation_id) {
    const since = new Date(Date.now() - MESSAGE_EMAIL_WINDOW_MINUTES * 60_000).toISOString()
    const { count } = await (supabase.from('notifications') as any)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', input.userId)
      .eq('type', 'message')
      .eq('data->>conversation_id', input.data.conversation_id)
      .gte('created_at', since)
    // The notification just created counts as one
    if ((count ?? 0) > 1) return
  }

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || null
  const email = renderNotificationEmail({ ...input, firstName })
  const { error } = await sendNotificationEmail(to, email)
  if (error) console.error('Resend error for notification email:', error)
}

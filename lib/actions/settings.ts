'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

interface ActionResult {
  success: boolean
  error?: string
  message?: string
}

/**
 * Update user profile information (full name, phone)
 */
export async function updateProfile(formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const fullName = formData.get('fullName') as string
    const phone = formData.get('phone') as string

    // Validate inputs
    if (!fullName || fullName.trim().length < 2) {
      return { success: false, error: 'Full name must be at least 2 characters' }
    }

    // Phone validation (optional but if provided, should be valid)
    if (phone && !/^[+]?[\d\s-]{10,}$/.test(phone.replace(/\s/g, ''))) {
      return { success: false, error: 'Please enter a valid phone number' }
    }

    const { error: updateError } = await (supabase.from('profiles') as any)
      .update({
        full_name: fullName.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    // Phone numbers live in the protected profile_contacts table
    const { error: phoneError } = updateError
      ? { error: null }
      : await (supabase.from('profile_contacts') as any).upsert(
          { user_id: user.id, phone: phone?.trim() || null, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        )
    if (phoneError) console.error('Phone update error:', phoneError)

    if (updateError || phoneError) {
      console.error('Profile update error:', updateError)
      return { success: false, error: 'Failed to update profile' }
    }

    revalidatePath('/settings')
    revalidatePath('/dashboard')

    return { success: true, message: 'Profile updated successfully' }
  } catch (error) {
    console.error('Update profile error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Update notification preferences
 */
export async function updateNotificationPreferences(formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const emailInquiries = formData.get('emailInquiries') === 'true'
    const emailMessages = formData.get('emailMessages') === 'true'
    const emailTransactions = formData.get('emailTransactions') === 'true'
    const emailMarketing = formData.get('emailMarketing') === 'true'
    const smsInquiries = formData.get('smsInquiries') === 'true'
    const smsTransactions = formData.get('smsTransactions') === 'true'

    // Check if preferences record exists
    const { data: existingPrefs } = await (supabase.from('notification_preferences') as any)
      .select('id')
      .eq('user_id', user.id)
      .single()

    const prefsData = {
      email_inquiries: emailInquiries,
      email_messages: emailMessages,
      email_transactions: emailTransactions,
      email_marketing: emailMarketing,
      sms_inquiries: smsInquiries,
      sms_transactions: smsTransactions,
      updated_at: new Date().toISOString(),
    }

    let updateError

    if (existingPrefs) {
      // Update existing record
      const result = await (supabase.from('notification_preferences') as any)
        .update(prefsData)
        .eq('user_id', user.id)
      updateError = result.error
    } else {
      // Insert new record
      const result = await (supabase.from('notification_preferences') as any)
        .insert({
          user_id: user.id,
          ...prefsData,
        })
      updateError = result.error
    }

    if (updateError) {
      console.error('Notification preferences update error:', updateError)
      return { success: false, error: 'Failed to update notification preferences' }
    }

    revalidatePath('/settings')

    return { success: true, message: 'Notification preferences updated' }
  } catch (error) {
    console.error('Update notification preferences error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Change user password
 */
export async function changePassword(formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const currentPassword = formData.get('currentPassword') as string
    const newPassword = formData.get('newPassword') as string
    const confirmPassword = formData.get('confirmPassword') as string

    // Validate inputs
    if (!currentPassword || !newPassword || !confirmPassword) {
      return { success: false, error: 'All password fields are required' }
    }

    if (newPassword !== confirmPassword) {
      return { success: false, error: 'New passwords do not match' }
    }

    if (newPassword.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters' }
    }

    if (currentPassword === newPassword) {
      return { success: false, error: 'New password must be different from current password' }
    }

    // Check the current password first, so someone using a left-open session can't take over
    // the account. A throwaway client is used so the user's own session cookies are untouched.
    if (!user.email) {
      return { success: false, error: 'Your account has no email address to check against' }
    }
    const checker = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )
    const { error: checkError } = await checker.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (checkError) {
      return { success: false, error: 'Your current password is not correct' }
    }
    await checker.auth.signOut({ scope: 'local' })

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (updateError) {
      console.error('Password update error:', updateError)
      // Check for common error types
      if (updateError.message?.includes('same as old')) {
        return { success: false, error: 'New password must be different from your current password' }
      }
      return { success: false, error: 'Failed to update password. Please try again.' }
    }

    return { success: true, message: 'Password changed successfully' }
  } catch (error) {
    console.error('Change password error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Request account deletion
 */
export async function requestAccountDeletion(): Promise<ActionResult> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Mark account for deletion (soft delete)
    const { error: updateError } = await (supabase.from('profiles') as any)
      .update({
        deletion_requested_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Account deletion request error:', updateError)
      return { success: false, error: 'Failed to request account deletion' }
    }

    // Sign out the user
    await supabase.auth.signOut()

    return {
      success: true,
      message: 'Account deletion requested. Your account will be deleted within 30 days.'
    }
  } catch (error) {
    console.error('Request account deletion error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Get user settings/preferences
 */
export async function getUserSettings() {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return null
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*, email, phone')
      .eq('id', user.id)
      .single()

    return {
      user,
      profile,
    }
  } catch (error) {
    console.error('Get user settings error:', error)
    return null
  }
}

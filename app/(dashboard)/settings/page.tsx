import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  ProfileSettingsForm,
  NotificationSettingsForm,
  SecuritySettingsForm,
  BillingSettings,
  DangerZone,
  LawyerPracticeSettings,
} from '@/components/settings'

interface Profile {
  full_name: string | null
  phone: string | null
  user_type: string | null
}

interface NotificationPreferences {
  email_inquiries?: boolean
  email_messages?: boolean
  email_transactions?: boolean
  email_marketing?: boolean
  sms_inquiries?: boolean
  sms_transactions?: boolean
}

interface Lawyer {
  id: string
  firm_name: string | null
  bar_number: string | null
  years_experience: number | null
  practice_areas: string[] | null
  office_phone: string | null
  office_address: string | null
  website: string | null
  bio: string | null
}

export default async function SettingsPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, email, phone')
    .eq('id', user.id)
    .single() as { data: Profile | null }

  // Get notification preferences from the separate table
  const { data: notificationPrefs } = await (supabase
    .from('notification_preferences') as any)
    .select('*')
    .eq('user_id', user.id)
    .single() as { data: NotificationPreferences | null }

  // Get lawyer data if user is a lawyer
  let lawyer: Lawyer | null = null
  if (profile?.user_type === 'lawyer') {
    const { data: lawyerData } = await (supabase as any)
      .from('lawyers')
      .select('id, firm_name, bar_number, years_experience, practice_areas, office_phone, office_address, website, bio')
      .eq('profile_id', user.id)
      .single()
    lawyer = lawyerData
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Settings</h1>
        <p className="mt-1 text-[15px] text-graphite">Your profile, notifications and account security.</p>
      </header>

      <ProfileSettingsForm profile={profile} email={user.email || ''} />

      <NotificationSettingsForm preferences={notificationPrefs} />

      <SecuritySettingsForm />

      {/* Listings and deals (sellers) */}
      {profile?.user_type === 'seller' && <BillingSettings />}

      {/* Practice details (lawyers) */}
      {profile?.user_type === 'lawyer' && lawyer && <LawyerPracticeSettings lawyer={lawyer} />}

      <DangerZone />
    </div>
  )
}

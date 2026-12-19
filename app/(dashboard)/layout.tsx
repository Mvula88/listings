import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardShell, getShellData } from '@/components/dashboard/dashboard-shell'

// Logged-in area, styled like the homepage: white page, thin grey lines,
// navy headings, mint for the active item. Phones get the menu as a
// sideways-scrolling row of tabs instead of the sidebar.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, email, phone')
    .eq('id', user.id)
    .single<{ user_type: string; roles: string[] | null; is_suspended?: boolean; [key: string]: any }>()

  // Check if user is suspended or deleted
  if (profile?.is_suspended) {
    redirect('/suspended')
  }

  // Check if user is a lawyer and verify their status
  if (profile?.user_type === 'lawyer') {
    const { data: lawyer } = await (supabase as any)
      .from('lawyers')
      .select('verified')
      .eq('profile_id', user.id)
      .single()

    // If no lawyer record exists, redirect to onboarding
    if (!lawyer) {
      redirect('/lawyers/onboarding')
    }

    // Redirect unverified lawyers to verification pending page
    if (!lawyer.verified) {
      redirect('/lawyer/verification-pending')
    }
  }

  const { adminRole } = await getShellData(user)

  return (
    <DashboardShell user={user} profile={profile} adminRole={adminRole}>
      {children}
    </DashboardShell>
  )
}

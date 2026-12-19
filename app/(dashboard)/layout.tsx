import { createClient, createServiceClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { DashboardNav } from '@/components/dashboard/nav'
import { UserMenu } from '@/components/dashboard/user-menu'
import { RoleSwitcher } from '@/components/dashboard/role-switcher'
import { ListPropertyButton } from '@/components/dashboard/list-property-button'
import type { UserRole } from '@/lib/actions/roles'
import { Suspense } from 'react'
import { NewMessageListener } from '@/components/messages/new-message-listener'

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

  // Get roles from profile, default to user_type if roles array doesn't exist
  const roles = (profile?.roles || (profile?.user_type ? [profile.user_type] : ['buyer'])) as UserRole[]
  const activeRole = (profile?.user_type || 'buyer') as UserRole

  // Check if user is an admin (for showing admin panel link)
  // Use service client to bypass RLS policies on admin_profiles
  const serviceClient = createServiceClient()
  const { data: adminProfile } = await serviceClient
    .from('admin_profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .single<{ role: string; is_active: boolean }>()

  const adminRole = adminProfile?.role || null
  const canList = profile?.user_type === 'buyer' || profile?.user_type === 'seller'

  return (
    <div className="flex min-h-screen flex-col bg-white text-charcoal md:h-screen md:overflow-hidden">
      <Suspense fallback={null}>
        <NewMessageListener />
      </Suspense>
      {/* Top bar */}
      <header className="shrink-0 border-b border-hairline bg-white">
        <div className="flex h-16 items-center gap-3 px-4 md:h-[72px] md:px-6">
          <Link href="/" aria-label="Propzuri home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/propzuri-logo.svg" alt="Propzuri" className="h-8 w-auto" />
          </Link>
          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <Link
              href="/browse"
              className="hidden min-h-[44px] items-center rounded-full px-3 text-[15px] font-medium text-charcoal hover:bg-[#f4f4f4] sm:flex"
            >
              Browse properties
            </Link>
            {canList && <ListPropertyButton userType={profile?.user_type || 'buyer'} />}
            <UserMenu user={user} profile={profile} adminRole={adminRole} />
          </div>
        </div>
      </header>

      {/* Phones and small tablets: role switcher and menu tabs under the top bar */}
      <div className="flex items-center gap-1 border-b border-hairline pl-4 md:hidden">
        <RoleSwitcher roles={roles} activeRole={activeRole} compact />
        <div className="min-w-0 flex-1">
          <DashboardNav userType={profile?.user_type} variant="tabs" />
        </div>
      </div>

      <div className="flex flex-1 md:overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden w-60 shrink-0 overflow-y-auto border-r border-hairline md:block">
          <div className="border-b border-hairline p-4">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-graphite">Viewing as</p>
            <RoleSwitcher roles={roles} activeRole={activeRole} />
          </div>
          <DashboardNav userType={profile?.user_type} />
        </aside>

        {/* Page content */}
        <main className="flex-1 md:overflow-y-auto">
          <div className="mx-auto max-w-[1120px] px-4 py-6 md:px-8 md:py-8">{children}</div>
        </main>
      </div>
    </div>
  )
}

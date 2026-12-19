import { Suspense } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { DashboardNav } from '@/components/dashboard/nav'
import { UserMenu } from '@/components/dashboard/user-menu'
import { RoleSwitcher } from '@/components/dashboard/role-switcher'
import { ListPropertyButton } from '@/components/dashboard/list-property-button'
import { NewMessageListener } from '@/components/messages/new-message-listener'
import type { UserRole } from '@/lib/actions/roles'

type ShellProfile = { user_type?: string; roles?: string[] | null; [key: string]: any } | null

/** What the frame needs: the profile and whether this person is staff. */
export async function getShellData(user: User) {
  const supabase = await createClient()
  const [{ data: profile }, { data: adminProfile }] = await Promise.all([
    supabase.from('profiles').select('*, email, phone').eq('id', user.id).maybeSingle<NonNullable<ShellProfile>>(),
    // Service client: admin_profiles is hidden by its own rules
    createServiceClient()
      .from('admin_profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .eq('is_active', true)
      .maybeSingle<{ role: string; is_active: boolean }>(),
  ])
  return { profile: profile ?? null, adminRole: adminProfile?.role || null }
}

/**
 * The signed-in frame: top bar, role switcher and menu (sidebar on tablet and
 * desktop, tabs on phones). Used by every dashboard page and by property pages
 * for signed-in people. `bare` leaves the page to set its own width and padding.
 */
export function DashboardShell({
  user,
  profile,
  adminRole,
  bare = false,
  children,
}: {
  user: User
  profile: ShellProfile
  adminRole: string | null
  bare?: boolean
  children: React.ReactNode
}) {
  const roles = (profile?.roles || (profile?.user_type ? [profile.user_type] : ['buyer'])) as UserRole[]
  const activeRole = (profile?.user_type || 'buyer') as UserRole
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
          {bare ? children : <div className="mx-auto max-w-[1120px] px-4 py-6 md:px-8 md:py-8">{children}</div>}
        </main>
      </div>
    </div>
  )
}

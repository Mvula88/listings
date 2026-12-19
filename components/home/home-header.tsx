import Link from 'next/link'
import { Suspense } from 'react'
import { CountryPicker } from '@/components/country/country-picker'
import { AccountMenu } from '@/components/home/account-menu'
import { DesktopSearch } from '@/components/home/desktop-search'
import { NotificationDropdown } from '@/components/dashboard/notification-dropdown'
import { NewMessageListener } from '@/components/messages/new-message-listener'

interface HomeHeaderProps {
  signedIn: boolean
  name?: string | null
  sellHref: string
  activeType?: string
  /** Pre-fills the header search (the browse page passes the current search) */
  searchWhere?: string
  searchMaxPrice?: string
}

/**
 * Homepage header.
 * Phones: slim bar with the logo and "Sell your property" (the bottom nav has the rest).
 * Tablet: adds the account menu, with the Where / Type / Max price search on a second row.
 * Desktop: logo, search in the centre, then "Sell your property" and the account menu.
 */
export function HomeHeader({ signedIn, name, sellHref, activeType, searchWhere, searchMaxPrice }: HomeHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-white">
      <div className="mx-auto max-w-[1360px] px-4 md:px-6 lg:px-10">
        {/* Desktop: three columns, so the search sits exactly in the page centre, in line with the tabs */}
        <div className="flex h-14 items-center justify-between gap-6 md:h-[72px] lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="Propzuri home" className="shrink-0 justify-self-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/propzuri-logo.svg" alt="Propzuri" className="h-8 w-auto lg:h-10" />
          </Link>

          <div className="hidden w-[440px] lg:block xl:w-[540px]">
            <DesktopSearch initialType={activeType} initialWhere={searchWhere} initialMaxPrice={searchMaxPrice} />
          </div>

          <div className="flex shrink-0 items-center justify-self-end gap-1 md:gap-3">
            <Suspense fallback={null}>
              <CountryPicker />
            </Suspense>
            <Link
              href={sellHref}
              // Signed in on phones the bottom bar has Sell, which leaves room for the bell
              className={`${signedIn ? 'hidden md:flex' : 'flex'} min-h-[44px] items-center whitespace-nowrap rounded-full px-1 md:px-3 text-[15px] font-medium text-charcoal hover:bg-[#f4f4f4]`}
            >
              Sell your property
            </Link>
            {/* Signed in: the bell, as in the dashboard */}
            {signedIn && <NotificationDropdown />}
            {signedIn && (
              <Suspense fallback={null}>
                <NewMessageListener />
              </Suspense>
            )}
            <div className="hidden md:block">
              <AccountMenu signedIn={signedIn} name={name} sellHref={sellHref} />
            </div>
          </div>
        </div>

        {/* Tablet: the search gets its own row */}
        <div className="hidden pb-4 md:flex md:justify-center lg:hidden">
          <DesktopSearch initialType={activeType} initialWhere={searchWhere} initialMaxPrice={searchMaxPrice} />
        </div>
      </div>
    </header>
  )
}

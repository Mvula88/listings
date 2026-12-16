'use client'

import Link from 'next/link'
import { Menu, UserRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface AccountMenuProps {
  signedIn: boolean
  name?: string | null
  sellHref: string
}

/** The pill at the top right: menu icon plus avatar, opening account links. */
export function AccountMenu({ signedIn, name, sellHref }: AccountMenuProps) {
  const initial = name?.trim()?.[0]?.toUpperCase()

  const signOut = async () => {
    await createClient().auth.signOut()
    window.location.href = '/'
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={signedIn ? 'Account menu' : 'Menu: log in or sign up'}
        className="flex h-11 items-center gap-2.5 rounded-full border border-hairline bg-white pl-3.5 pr-1.5 transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <Menu className="h-4 w-4 text-charcoal" strokeWidth={2} aria-hidden />
        <span
          aria-hidden
          className="flex h-8 w-8 items-center justify-center rounded-full bg-graphite text-[13px] font-semibold text-white"
        >
          {signedIn && initial ? initial : <UserRound className="h-5 w-5" strokeWidth={1.75} />}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
        {signedIn ? (
          <>
            <DropdownMenuItem asChild>
              <Link href="/dashboard" className="font-semibold">Dashboard</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/messages">Messages</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/offers">Offers</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/viewings">Viewings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/transactions">Deals</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/favorites">Saved properties</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/properties">My listings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">Settings</Link>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/login" className="font-semibold">Log in</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/register">Sign up</Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={sellHref}>Sell your property</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/how-it-works">How it works</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/faq">Help</Link>
        </DropdownMenuItem>
        {signedIn && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>Log out</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

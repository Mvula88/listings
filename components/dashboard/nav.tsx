'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { MESSAGES_CHANGED_EVENT } from '@/components/messages/new-message-listener'
import {
  Home,
  Building,
  MessageSquare,
  FileText,
  Settings,
  Users,
  Briefcase,
  PlusCircle,
  Star,
  Heart,
  LayoutDashboard,
  Calendar,
  DollarSign,
} from 'lucide-react'

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  userTypes?: string[]
}

const navItems: NavItem[] = [
  {
    // The listings home, as on the public site (search and filters live there)
    title: 'Home',
    href: '/',
    icon: Home,
    userTypes: ['buyer', 'seller']
  },
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'My Properties',
    href: '/properties',
    icon: Building,
    userTypes: ['seller']
  },
  {
    title: 'Featured Listings',
    href: '/featured',
    icon: Star,
    userTypes: ['seller']
  },
  {
    title: 'Saved Properties',
    href: '/saved',
    icon: Heart,
    userTypes: ['buyer']
  },
  {
    title: 'List Property',
    href: '/properties/new',
    icon: PlusCircle,
    userTypes: ['seller']
  },
  {
    title: 'Viewings',
    href: '/viewings',
    icon: Calendar,
    userTypes: ['buyer', 'seller']
  },
  {
    title: 'Offers',
    href: '/offers',
    icon: DollarSign,
    userTypes: ['buyer', 'seller']
  },
  {
    title: 'Transactions',
    href: '/transactions',
    icon: FileText,
    userTypes: ['buyer', 'seller']
  },
  {
    title: 'Messages',
    href: '/messages',
    icon: MessageSquare,
  },
  {
    title: 'Deal Management',
    href: '/lawyer-deals',
    icon: FileText,
    userTypes: ['lawyer']
  },
  {
    title: 'Clients',
    href: '/clients',
    icon: Users,
    userTypes: ['lawyer']
  },
  {
    title: 'My Practice',
    href: '/practice',
    icon: Briefcase,
    userTypes: ['lawyer']
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

/**
 * Things waiting for this user, shown as badges in the menu:
 * - offers: offers on their listings that are still pending, and counter offers sellers sent back
 * - deals: accepted deals where they still need to choose their conveyancer
 * - messages: unread messages (updated live as they arrive)
 * Checked on every page change, when the tab is focused again, and every 30 seconds (like the bell).
 */
const CLOSED_DEAL_STATUSES = '(completed,cancelled)'

function useWaitingCounts(pathname: string) {
  const [counts, setCounts] = useState({ offers: 0, deals: 0, messages: 0 })

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || cancelled) return
      const head = { count: 'exact' as const, head: true }
      const [received, countered, buyerDeals, sellerDeals, unread] = await Promise.all([
        supabase.from('property_offers').select('id', head).eq('seller_id', user.id).eq('status', 'pending'),
        supabase.from('property_offers').select('id', head).eq('buyer_id', user.id).eq('status', 'countered'),
        supabase.from('transactions').select('id', head).eq('buyer_id', user.id).is('lawyer_buyer_id', null).not('status', 'in', CLOSED_DEAL_STATUSES),
        supabase.from('transactions').select('id', head).eq('seller_id', user.id).is('lawyer_seller_id', null).not('status', 'in', CLOSED_DEAL_STATUSES),
        supabase.from('messages').select('id', head).eq('recipient_id', user.id).eq('read', false),
      ])
      if (!cancelled) {
        setCounts({
          offers: (received.count || 0) + (countered.count || 0),
          deals: (buyerDeals.count || 0) + (sellerDeals.count || 0),
          messages: unread.count || 0,
        })
      }
    }

    load()
    const interval = setInterval(load, 30000)
    const onFocus = () => load()
    window.addEventListener('focus', onFocus)
    // New messages and read receipts arrive live (see NewMessageListener)
    window.addEventListener(MESSAGES_CHANGED_EVENT, onFocus)
    return () => {
      cancelled = true
      clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener(MESSAGES_CHANGED_EVENT, onFocus)
    }
  }, [pathname])

  return counts
}

function CountBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null
  return (
    <span
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-semibold leading-none text-white tabular-nums',
        className
      )}
      aria-label={`${count} waiting for your answer`}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

/**
 * Dashboard menu.
 * sidebar: vertical list (tablet and desktop).
 * tabs: sideways-scrolling row with an underline on the active item (phones).
 */
export function DashboardNav({ userType, variant = 'sidebar' }: { userType?: string; variant?: 'sidebar' | 'tabs' }) {
  const pathname = usePathname()
  const waiting = useWaitingCounts(pathname)
  const badgeFor = (href: string) =>
    href === '/offers' ? waiting.offers : href === '/transactions' ? waiting.deals : href === '/messages' ? waiting.messages : 0

  // Default to 'buyer' if no userType is set
  const effectiveUserType = userType || 'buyer'

  const filteredItems = navItems.filter(item => {
    if (!item.userTypes) return true
    return item.userTypes.includes(effectiveUserType)
  })

  // The most specific matching item is the active one, so /properties/new lights up
  // "List Property" and not "My Properties"
  // A public listing page (/properties/<id>) is not "My Properties"
  const isListingPage = /^\/properties\/[^/]+$/.test(pathname) && pathname !== '/properties/new'
  const matches = (href: string) =>
    pathname === href || (pathname.startsWith(href + '/') && !(href === '/properties' && isListingPage))
  const activeHref = filteredItems
    .map((item) => item.href)
    .filter(matches)
    .sort((a, b) => b.length - a.length)[0]
  const isActive = (href: string) => href === activeHref

  // Phones: keep the current tab in view in the sideways-scrolling row
  const tabsRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (variant !== 'tabs') return
    const el = tabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]')
    el?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname, variant])

  if (variant === 'tabs') {
    return (
      <nav
        ref={tabsRef}
        aria-label="Dashboard"
        className="no-scrollbar flex gap-5 overflow-x-auto pl-3 pr-8 [mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent)]"
      >
        {filteredItems.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-[44px] shrink-0 items-center border-b-2 pb-2 pt-3 text-[14px] font-medium transition-colors',
                active ? 'border-charcoal text-charcoal' : 'border-transparent text-graphite hover:text-charcoal'
              )}
            >
              {item.title}
              <CountBadge count={badgeFor(item.href)} className="ml-1.5" />
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav aria-label="Dashboard" className="space-y-0.5 p-3">
      {filteredItems.map((item) => {
        const Icon = item.icon
        const active = isActive(item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] transition-colors',
              active
                ? 'bg-mint font-semibold text-brand-700'
                : 'font-medium text-[#4a4a4a] hover:bg-[#f4f4f4] hover:text-charcoal'
            )}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden />
            {item.title}
            <CountBadge count={badgeFor(item.href)} className="ml-auto" />
          </Link>
        )
      })}
    </nav>
  )
}

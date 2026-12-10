'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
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
  Search,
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
    title: 'Dashboard',
    href: '/dashboard',
    icon: Home,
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
    title: 'Browse Properties',
    href: '/browse',
    icon: Search,
    userTypes: ['buyer']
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
  },
  {
    title: 'Offers',
    href: '/offers',
    icon: DollarSign,
  },
  {
    title: 'Transactions',
    href: '/transactions',
    icon: FileText,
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
 * Dashboard menu.
 * sidebar: vertical list (tablet and desktop).
 * tabs: sideways-scrolling row with an underline on the active item (phones).
 */
export function DashboardNav({ userType, variant = 'sidebar' }: { userType?: string; variant?: 'sidebar' | 'tabs' }) {
  const pathname = usePathname()

  // Default to 'buyer' if no userType is set
  const effectiveUserType = userType || 'buyer'

  const filteredItems = navItems.filter(item => {
    if (!item.userTypes) return true
    return item.userTypes.includes(effectiveUserType)
  })

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  if (variant === 'tabs') {
    return (
      <nav aria-label="Dashboard" className="no-scrollbar flex gap-5 overflow-x-auto px-4">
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
          </Link>
        )
      })}
    </nav>
  )
}

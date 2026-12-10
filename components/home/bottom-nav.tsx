import Link from 'next/link'
import { CircleUserRound, Heart, Plus, Search } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/**
 * Phone-only navigation bar fixed to the bottom of the screen (68px).
 * Pages that use it need bottom padding so content isn't hidden behind it.
 */
export function BottomNav({ signedIn, sellHref }: { signedIn: boolean; sellHref: string }) {
  const items = [
    { href: '/', label: 'Explore', icon: Search, active: true },
    { href: signedIn ? '/favorites' : '/login', label: 'Saved', icon: Heart },
    { href: sellHref, label: 'Sell', icon: Plus },
    signedIn
      ? { href: '/dashboard', label: 'Profile', icon: CircleUserRound }
      : { href: '/login', label: 'Log in', icon: CircleUserRound },
  ]

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex h-[68px] max-w-md items-stretch justify-around">
        {items.map(({ href, label, icon: Icon, active }) => (
          <li key={label} className="flex-1">
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-full flex-col items-center justify-center gap-1 text-[12px] font-medium',
                active ? 'text-brand-600' : 'text-graphite hover:text-charcoal'
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

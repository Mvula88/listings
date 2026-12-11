import Link from 'next/link'
import { Building, Building2, House, LayoutGrid, Map, Store, Warehouse, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const tabs: { type: string | null; label: string; icon: LucideIcon; desktopOnly?: boolean }[] = [
  { type: null, label: 'All', icon: LayoutGrid },
  { type: 'house', label: 'Houses', icon: House },
  { type: 'apartment', label: 'Flats', icon: Building },
  { type: 'townhouse', label: 'Townhouses', icon: Building2, desktopOnly: true },
  { type: 'land', label: 'Plots', icon: Map },
  { type: 'farm', label: 'Farms', icon: Warehouse },
  { type: 'commercial', label: 'Commercial', icon: Store, desktopOnly: true },
]

/**
 * Property-type tabs under the header. Each one filters the listings on the
 * page it sits on (the homepage by default, or /browse). Other filters on
 * /browse are kept through `keep`.
 */
export function CategoryTabs({
  active,
  basePath = '/',
  keep = {},
}: {
  active?: string
  basePath?: string
  keep?: Record<string, string | undefined>
}) {
  const hrefFor = (type: string | null) => {
    const params = new URLSearchParams()
    for (const [k, v] of Object.entries(keep)) if (v && k !== 'type') params.set(k, v)
    if (type) params.set('type', type)
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }

  return (
    <nav aria-label="Property types" className="border-b border-hairline">
      <ul className="no-scrollbar mx-auto flex max-w-[1360px] gap-6 overflow-x-auto px-4 md:justify-center md:gap-8 md:px-6 lg:gap-10 lg:px-10">
        {tabs.map(({ type, label, icon: Icon, desktopOnly }) => {
          const isActive = (type ?? '') === (active ?? '')
          return (
            <li key={label} className={cn('shrink-0', desktopOnly && 'hidden lg:block')}>
              <Link
                href={hrefFor(type)}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex min-h-[44px] min-w-[44px] flex-col items-center gap-1.5 border-b-2 pb-2.5 pt-3 transition-colors',
                  isActive
                    ? 'border-charcoal text-charcoal'
                    : 'border-transparent text-graphite hover:border-hairline hover:text-charcoal'
                )}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.5} aria-hidden />
                <span className="text-[12px] font-medium">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

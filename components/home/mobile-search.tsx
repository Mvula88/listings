'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Search, SlidersHorizontal } from 'lucide-react'
import { FilterDrawer } from '@/components/properties/filter-drawer'

interface MobileSearchProps {
  countries: any[]
  currentFilters: Record<string, string | undefined>
}

/**
 * The phone search pill: free-text search plus a round button that opens the
 * existing filters drawer (type, price, bedrooms, country).
 */
export function MobileSearch({ countries, currentFilters }: MobileSearchProps) {
  const router = useRouter()
  // Signed-in people search inside the dashboard; everyone else on /browse
  const base = usePathname() === '/dashboard' ? '/dashboard' : '/browse'
  const [q, setQ] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(q.trim() ? `${base}?q=${encodeURIComponent(q.trim())}` : base)
  }

  return (
    <div className="flex h-[54px] items-center rounded-full border border-hairline bg-white pl-3.5 pr-[5px] shadow-[0_2px_12px_rgba(0,0,0,.12)]">
      <form onSubmit={submit} role="search" className="flex min-w-0 flex-1 items-center gap-2.5">
        <Search className="h-[18px] w-[18px] shrink-0 text-charcoal" strokeWidth={2.25} aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search town, suburb or 3 bedroom"
          aria-label="Search town, suburb or 3 bedroom"
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent text-[16px] text-charcoal placeholder-graphite placeholder:text-[15px] placeholder:tracking-[-0.01em] focus:outline-none"
        />
      </form>
      <FilterDrawer
        countries={countries}
        currentFilters={currentFilters}
        trigger={(open, count) => (
          <button
            type="button"
            onClick={open}
            aria-label={count > 0 ? `Filters (${count} on)` : 'Filters'}
            className="relative ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline text-charcoal"
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
            {count > 0 && (
              <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        )}
      />
    </div>
  )
}

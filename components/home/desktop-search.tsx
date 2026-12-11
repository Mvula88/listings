'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { SearchPicker } from '@/components/home/search-picker'
import { propertyTypes } from '@/lib/property-types'

const maxPrices = [500_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000]

const priceLabel = (n: number) => (n >= 1_000_000 ? `N$ ${n / 1_000_000}M` : `N$ ${n / 1000}k`)

/**
 * The header search on tablet and desktop: Where / Type / Max price, then a
 * round green search button. Sends people to /browse with those filters.
 */
export function DesktopSearch({
  initialType = '',
  initialWhere = '',
  initialMaxPrice = '',
}: {
  initialType?: string
  initialWhere?: string
  initialMaxPrice?: string
}) {
  const router = useRouter()
  const [where, setWhere] = useState(initialWhere)
  const [type, setType] = useState(initialType)
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    // "Where" searches towns, suburbs and addresses (see the browse page's q search)
    if (where.trim()) params.set('q', where.trim())
    if (type) params.set('type', type)
    if (maxPrice) params.set('maxPrice', maxPrice)
    router.push(`/browse${params.toString() ? `?${params}` : ''}`)
  }

  const segment = 'relative flex h-full min-w-0 flex-col justify-center rounded-full px-5 hover:bg-[#f4f4f4] focus-within:bg-[#f4f4f4]'
  const label = 'text-[12px] font-semibold text-charcoal'
  const field = 'w-full truncate bg-transparent text-[14px] text-graphite placeholder-graphite focus:text-charcoal focus:outline-none'

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex h-[56px] w-full max-w-[540px] items-center rounded-full border border-hairline bg-white shadow-[0_2px_12px_rgba(0,0,0,.12)]"
    >
      <label className={`${segment} flex-[1.4]`}>
        <span className={label}>Where</span>
        <input
          value={where}
          onChange={(e) => setWhere(e.target.value)}
          placeholder="Town or suburb"
          className={field}
        />
      </label>
      <span aria-hidden className="h-8 w-px shrink-0 bg-hairline" />
      <SearchPicker
        label="Type"
        value={type}
        onChange={setType}
        className="flex-1"
        options={[{ value: '', label: 'Any type' }, ...propertyTypes.map((t) => ({ value: t.value, label: t.label }))]}
      />
      <span aria-hidden className="h-8 w-px shrink-0 bg-hairline" />
      <SearchPicker
        label="Max price"
        value={maxPrice}
        onChange={setMaxPrice}
        className="flex-1"
        menuWidth="w-[180px]"
        options={[
          { value: '', label: 'Any price' },
          ...maxPrices.map((p) => ({ value: String(p), label: priceLabel(p) })),
          // A price typed in the filters that isn't one of the steps
          ...(maxPrice && !maxPrices.includes(Number(maxPrice)) && Number(maxPrice) > 0
            ? [{ value: maxPrice, label: `N$ ${Number(maxPrice).toLocaleString('en-US')}` }]
            : []),
        ]}
      />
      <button
        type="submit"
        aria-label="Search properties"
        className="mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700"
      >
        <Search className="h-5 w-5" strokeWidth={2.25} aria-hidden />
      </button>
    </form>
  )
}

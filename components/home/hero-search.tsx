'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, ChevronDown, MapPin, Search } from 'lucide-react'
import { propertyTypes } from '@/lib/property-types'

/** The search bar under the home page hero. Sends people to /browse with filters. */
export function HeroSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [city, setCity] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (type) params.set('type', type)
    if (city.trim()) params.set('city', city.trim())
    router.push(`/browse${params.toString() ? `?${params}` : ''}`)
  }

  const fieldClass =
    'w-full bg-transparent pl-12 pr-4 py-3 text-[15px] text-ink placeholder-stone-500 focus:outline-none'

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-3 flex flex-col md:flex-row gap-3 md:items-center"
    >
      <div className="flex-1 flex flex-col md:flex-row md:items-center border border-stone-200 rounded-xl md:divide-x divide-stone-200">
        <label className="relative flex-[1.5] flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-ink pointer-events-none" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by keyword, e.g. 3 bedroom"
            aria-label="Keyword"
            className={fieldClass}
          />
        </label>
        <label className="relative flex-1 flex items-center border-t md:border-t-0 border-stone-200">
          <Building2 className="absolute left-4 w-5 h-5 text-ink pointer-events-none" />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Property type"
            className={`${fieldClass} appearance-none pr-9 cursor-pointer`}
          >
            <option value="">Property type (Any)</option>
            {propertyTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 w-4 h-4 text-ink pointer-events-none" />
        </label>
        <label className="relative flex-1 flex items-center border-t md:border-t-0 border-stone-200">
          <MapPin className="absolute left-4 w-5 h-5 text-ink pointer-events-none" />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Town or city"
            aria-label="Town or city"
            className={fieldClass}
          />
        </label>
      </div>
      <button
        type="submit"
        className="md:w-52 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-[15px] transition-colors"
      >
        Search properties
      </button>
    </form>
  )
}

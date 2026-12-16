'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface SortSelectProps {
  currentSort?: string
}

export function SortSelect({ currentSort }: SortSelectProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Signed-in people search inside the dashboard; everyone else on /browse
  const base = usePathname() === '/dashboard' ? '/dashboard' : '/browse'

  function handleSortChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'newest') {
      params.set('sort', value)
    } else {
      params.delete('sort')
    }
    router.push(`${base}?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-[13px] text-graphite sm:inline">Sort</span>
      <Select value={currentSort || 'newest'} onValueChange={handleSortChange}>
        <SelectTrigger className="h-10 w-[168px] rounded-[10px] border-hairline text-[14px] text-charcoal">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Newest first</SelectItem>
          <SelectItem value="price-asc">Price: low to high</SelectItem>
          <SelectItem value="price-desc">Price: high to low</SelectItem>
          <SelectItem value="popular">Most viewed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

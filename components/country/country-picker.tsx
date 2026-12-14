'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Check, ChevronDown, MapPin } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  COUNTRY_COOKIE,
  SITE_COUNTRIES,
  isSiteCountry,
  parseCountryChoice,
  type CountryChoice,
  type SiteCountry,
} from '@/lib/country/preference'

function readChoice(): CountryChoice | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COUNTRY_COOKIE}=([^;]*)`))
  return parseCountryChoice(match?.[1])
}

function saveChoice(choice: CountryChoice) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${COUNTRY_COOKIE}=${choice}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`
}

const OPTIONS: { value: CountryChoice; label: string }[] = [
  { value: 'NA', label: SITE_COUNTRIES.NA },
  { value: 'ZA', label: SITE_COUNTRIES.ZA },
  { value: 'ALL', label: 'All countries' },
]

/**
 * Header switch for which country's listings to show, plus a one-time suggestion based on
 * where the visitor is (like "We see you're in Namibia. Show properties in Namibia?").
 */
export function CountryPicker() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [choice, setChoice] = useState<CountryChoice | null>(null)
  const [suggested, setSuggested] = useState<SiteCountry | null>(null)

  useEffect(() => {
    const saved = readChoice()
    setChoice(saved)
    if (saved) return
    // First visit: ask where they are browsing from
    let cancelled = false
    fetch('/api/geo')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && isSiteCountry(data?.country)) setSuggested(data.country)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const choose = (next: CountryChoice) => {
    saveChoice(next)
    setChoice(next)
    setSuggested(null)
    // A country picked in the Browse filters would override the choice, so drop it
    if (pathname === '/browse' && searchParams.has('country')) {
      const params = new URLSearchParams(searchParams.toString())
      params.delete('country')
      const qs = params.toString()
      router.replace(qs ? `/browse?${qs}` : '/browse')
    }
    router.refresh()
  }

  const label = choice && choice !== 'ALL' ? SITE_COUNTRIES[choice] : 'All countries'

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full px-2 text-[14px] font-medium text-charcoal hover:bg-[#f4f4f4] md:px-3"
          aria-label={`Showing properties in ${label}. Change country`}
        >
          <MapPin className="h-4 w-4 text-brand-600" aria-hidden />
          <span className="hidden sm:inline">{choice ? label : 'Country'}</span>
          <span className="sm:hidden">{choice && choice !== 'ALL' ? choice : 'All'}</span>
          <ChevronDown className="h-3.5 w-3.5 text-graphite" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <p className="px-2 py-1.5 text-[12px] text-graphite">Show properties in</p>
          {OPTIONS.map((o) => (
            <DropdownMenuItem key={o.value} onSelect={() => choose(o.value)} className="flex items-center justify-between">
              {o.label}
              {(choice ?? 'ALL') === o.value && <Check className="h-4 w-4 text-brand-600" aria-hidden />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={suggested !== null} onOpenChange={(open) => !open && choose('ALL')}>
        <DialogContent className="max-w-[420px] rounded-[16px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[20px] text-navy">
              <MapPin className="h-5 w-5 text-brand-600" aria-hidden />
              Browsing from {suggested ? SITE_COUNTRIES[suggested] : ''}?
            </DialogTitle>
            <DialogDescription className="pt-1 text-[15px] leading-relaxed text-graphite">
              It looks like you&apos;re in {suggested ? SITE_COUNTRIES[suggested] : ''}. Would you like to see
              properties in {suggested ? SITE_COUNTRIES[suggested] : ''}? You can change this any time at the top of
              the page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <button
              type="button"
              onClick={() => choose('ALL')}
              className="h-11 rounded-[10px] border border-hairline px-5 text-[15px] font-semibold text-charcoal hover:bg-[#f4f4f4]"
            >
              Show all countries
            </button>
            <button
              type="button"
              onClick={() => suggested && choose(suggested)}
              className="h-11 rounded-[10px] bg-brand-600 px-5 text-[15px] font-semibold text-white hover:bg-brand-700"
            >
              Show {suggested ? SITE_COUNTRIES[suggested] : ''}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

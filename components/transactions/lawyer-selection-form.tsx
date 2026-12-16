'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { selectConveyancer } from '@/lib/actions/conveyancers'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Star,
  MapPin,
  Calendar,
  Award,
  Languages,
  Loader2,
  CheckCircle
} from 'lucide-react'
import { formatPrice } from '@/lib/utils/format'
import { toast } from 'sonner'
import { publicErrorMessage } from '@/lib/errors/public-error'

type SortKey = 'rating' | 'fee' | 'experience' | 'deals'

const selectClass =
  'h-10 w-full rounded-[10px] border border-hairline bg-white px-3 text-[14px] text-charcoal focus:outline-none focus:ring-2 focus:ring-brand-600/30'

function initialsOf(name: string | null | undefined) {
  return (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

interface LawyerSelectionFormProps {
  lawyers: any[]
  transaction: any
  userRole: 'buyer' | 'seller'
}

export function LawyerSelectionForm({ lawyers, transaction, userRole }: LawyerSelectionFormProps) {
  const [selectedLawyer, setSelectedLawyer] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const currency = transaction.property?.currency || 'NAD'
  const feeOf = (lawyer: any): number | null => {
    const n = Number(userRole === 'buyer' ? lawyer.flat_fee_buyer : lawyer.flat_fee_seller)
    return n > 0 ? n : null
  }

  // Filters
  const cities = useMemo(
    () => Array.from(new Set(lawyers.map((l) => (l.city || '').trim()).filter(Boolean))).sort(),
    [lawyers]
  )
  const languages = useMemo(
    () => Array.from(new Set(lawyers.flatMap((l) => (Array.isArray(l.languages) ? l.languages : [])))).sort(),
    [lawyers]
  )
  const propertyCity = (transaction.property?.city || '').trim()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState(() =>
    cities.find((c) => c.toLowerCase() === propertyCity.toLowerCase()) || ''
  )
  const [language, setLanguage] = useState('')
  const [maxFee, setMaxFee] = useState('')
  const [sort, setSort] = useState<SortKey>('rating')

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    const limit = Number(maxFee) > 0 ? Number(maxFee) : null
    const list = lawyers.filter((l) => {
      if (q && !`${l.firm_name || ''} ${l.profile?.full_name || ''}`.toLowerCase().includes(q)) return false
      if (city && (l.city || '').trim().toLowerCase() !== city.toLowerCase()) return false
      if (language && !(Array.isArray(l.languages) && l.languages.includes(language))) return false
      if (limit != null) {
        const fee = feeOf(l)
        if (fee == null || fee > limit) return false
      }
      return true
    })
    const num = (v: unknown) => Number(v) || 0
    return list.sort((a, b) => {
      if (sort === 'fee') return (feeOf(a) ?? Infinity) - (feeOf(b) ?? Infinity)
      if (sort === 'experience') return num(b.years_experience) - num(a.years_experience)
      if (sort === 'deals') return num(b.transactions_completed) - num(a.transactions_completed)
      return num(b.average_rating ?? b.rating) - num(a.average_rating ?? a.rating)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lawyers, search, city, language, maxFee, sort])

  const filtersOn = Boolean(search || city || language || maxFee)
  function clearFilters() {
    setSearch('')
    setCity('')
    setLanguage('')
    setMaxFee('')
  }

  // A choice hidden by the filters can't be confirmed by mistake
  useEffect(() => {
    if (selectedLawyer && !shown.some((l) => l.id === selectedLawyer)) setSelectedLawyer(null)
  }, [shown, selectedLawyer])

  async function handleConfirmSelection() {
    if (!selectedLawyer) return

    setLoading(true)
    try {
      const result = await selectConveyancer(transaction.id, selectedLawyer)
      if (!result.success) {
        toast.error(result.error || 'We could not save your choice. Please try again.')
        return
      }
      setSuccess(true)
      setTimeout(() => {
        router.push(`/transactions/${transaction.id}`)
        router.refresh()
      }, 1500)
    } catch (error) {
      console.error('Error selecting lawyer:', error)
      toast.error(publicErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div role="status" className="rounded-[14px] border border-hairline bg-white px-6 py-10 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mint">
          <CheckCircle className="h-6 w-6 text-brand-600" aria-hidden />
        </span>
        <h3 className="text-[17px] font-semibold text-charcoal">Conveyancer chosen</h3>
        <p className="mt-1 text-[14px] text-graphite">They will contact you to start the transfer.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[14px] border border-hairline bg-white p-4 md:p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[17px] font-semibold text-charcoal">Available conveyancers</h2>
          {lawyers.length > 0 && (
            <p className="text-[13px] text-graphite">
              {shown.length} of {lawyers.length} shown
              {filtersOn && (
                <button type="button" onClick={clearFilters} className="ml-3 font-semibold text-brand-700 hover:underline">
                  Clear filters
                </button>
              )}
            </p>
          )}
        </div>

        {lawyers.length > 0 && (
          <div className="mb-4 grid gap-3 rounded-[12px] bg-[#fafafa] p-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="lawyer-search" className="mb-1 block text-[12px] font-medium text-graphite">Search</label>
              <input
                id="lawyer-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Firm or lawyer name"
                className={selectClass}
              />
            </div>
            <div>
              <label htmlFor="lawyer-city" className="mb-1 block text-[12px] font-medium text-graphite">City</label>
              <select id="lawyer-city" value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lawyer-language" className="mb-1 block text-[12px] font-medium text-graphite">Language</label>
              <select id="lawyer-language" value={language} onChange={(e) => setLanguage(e.target.value)} className={selectClass}>
                <option value="">Any language</option>
                {languages.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lawyer-fee" className="mb-1 block text-[12px] font-medium text-graphite">Highest fee</label>
              <input
                id="lawyer-fee"
                type="number"
                inputMode="numeric"
                min={0}
                step={500}
                value={maxFee}
                onChange={(e) => setMaxFee(e.target.value)}
                placeholder="Any"
                className={selectClass}
              />
            </div>
            <div>
              <label htmlFor="lawyer-sort" className="mb-1 block text-[12px] font-medium text-graphite">Sort by</label>
              <select id="lawyer-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={selectClass}>
                <option value="rating">Highest rated</option>
                <option value="fee">Lowest fee</option>
                <option value="experience">Most experience</option>
                <option value="deals">Most deals</option>
              </select>
            </div>
          </div>
        )}

        <RadioGroup value={selectedLawyer || ''} onValueChange={setSelectedLawyer}>
          <div className="space-y-3">
            {shown.map((lawyer) => {
              const fee = feeOf(lawyer)
              const initials = initialsOf(lawyer.firm_name || lawyer.profile?.full_name)
              const selected = selectedLawyer === lawyer.id

              return (
                <Label key={lawyer.id} htmlFor={lawyer.id} className="block cursor-pointer">
                  <div
                    className={`rounded-[12px] border p-4 transition-colors ${
                      selected ? 'border-brand-600 bg-mint' : 'border-hairline bg-white hover:bg-[#fafafa]'
                    }`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <RadioGroupItem value={lawyer.id} id={lawyer.id} className="mt-1" />

                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarImage src={lawyer.profile?.avatar_url} />
                        <AvatarFallback className="bg-mint text-brand-700">{initials || 'LW'}</AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h4 className="truncate text-[15px] font-semibold text-charcoal">{lawyer.firm_name}</h4>
                            {lawyer.city && (
                              <p className="flex items-center gap-1 text-[13px] text-graphite">
                                <MapPin className="h-3 w-3" aria-hidden />
                                {lawyer.city}
                              </p>
                            )}
                          </div>
                          <div className="sm:text-right">
                            <p className="text-[16px] font-bold text-charcoal tabular-nums">
                              {fee ? formatPrice(fee, currency) : 'Ask for a quote'}
                            </p>
                            {fee ? <p className="text-[12px] text-graphite">Flat fee</p> : null}
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-charcoal">
                          <span className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
                            <span className="font-medium">{Number(lawyer.average_rating ?? lawyer.rating) || 0}</span>
                            <span className="sr-only">rating</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Award className="h-4 w-4 text-graphite" aria-hidden />
                            {lawyer.transactions_completed || 0} deals
                          </span>
                          {lawyer.years_experience != null && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-graphite" aria-hidden />
                              {lawyer.years_experience} years experience
                            </span>
                          )}
                          {lawyer.verified && (
                            <span className="inline-flex items-center rounded-full bg-mint px-2 py-0.5 text-[12px] font-medium text-brand-700">
                              Verified
                            </span>
                          )}
                        </div>

                        {lawyer.languages && lawyer.languages.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <Languages className="h-4 w-4 text-graphite" aria-hidden />
                            {lawyer.languages.map((lang: string) => (
                              <span key={lang} className="rounded-full bg-[#f2f2f2] px-2 py-0.5 text-[12px] text-charcoal">
                                {lang}
                              </span>
                            ))}
                          </div>
                        )}

                        {lawyer.bio && <p className="mt-2 line-clamp-2 text-[13px] text-graphite">{lawyer.bio}</p>}
                      </div>
                    </div>
                  </div>
                </Label>
              )
            })}
          </div>
        </RadioGroup>

        {lawyers.length > 0 && shown.length === 0 && (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-8 text-center">
            <p className="text-[15px] font-semibold text-charcoal">No conveyancers match these filters</p>
            <button type="button" onClick={clearFilters} className="mt-2 text-[14px] font-semibold text-brand-700 hover:underline">
              Clear filters
            </button>
          </div>
        )}

        {lawyers.length === 0 && (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-8 text-center">
            <p className="text-[15px] font-semibold text-charcoal">No conveyancers available in your area yet</p>
            <p className="mt-1 text-[14px] text-graphite">Please check back soon.</p>
          </div>
        )}
      </section>

      {selectedLawyer && (
        <button
          type="button"
          onClick={handleConfirmSelection}
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Confirm conveyancer
        </button>
      )}
    </div>
  )
}
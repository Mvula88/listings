'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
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
  const supabase: any = createClient()

  async function handleConfirmSelection() {
    if (!selectedLawyer) return

    setLoading(true)
    try {
      // Update transaction with selected lawyer
      const updateData = userRole === 'buyer' 
        ? { lawyer_buyer_id: selectedLawyer }
        : { lawyer_seller_id: selectedLawyer }

      const { error } = await supabase
        .from('transactions')
        .update(updateData)
        .eq('id', transaction.id)

      if (error) throw error

      // Create lawyer match record
      await supabase
        .from('lawyer_matches')
        .insert({
          transaction_id: transaction.id,
          user_id: userRole === 'buyer' ? transaction.buyer_id : transaction.seller_id,
          lawyer_id: selectedLawyer,
          user_type: userRole,
          status: 'selected',
          selected_at: new Date().toISOString()
        })

      // Check if both parties have selected lawyers
      const { data: updatedTransaction } = await supabase
        .from('transactions')
        .select('lawyer_buyer_id, lawyer_seller_id')
        .eq('id', transaction.id)
        .single()

      if (updatedTransaction?.lawyer_buyer_id && updatedTransaction?.lawyer_seller_id) {
        // Update transaction status
        await supabase
          .from('transactions')
          .update({ 
            status: 'lawyers_selected',
            lawyers_selected_at: new Date().toISOString()
          })
          .eq('id', transaction.id)
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/transactions/${transaction.id}`)
        router.refresh()
      }, 2000)
    } catch (error) {
      console.error('Error selecting lawyer:', error)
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
        <h2 className="mb-4 text-[17px] font-semibold text-charcoal">Available conveyancers</h2>
        <RadioGroup value={selectedLawyer || ''} onValueChange={setSelectedLawyer}>
          <div className="space-y-3">
            {lawyers.map((lawyer) => {
              const fee = userRole === 'buyer' ? lawyer.flat_fee_buyer : lawyer.flat_fee_seller
              const initials = lawyer.profile?.full_name
                ?.split(' ')
                .map((n: string) => n[0])
                .join('')
                .toUpperCase()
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
                              {fee ? formatPrice(fee, 'ZAR') : 'Ask for a quote'}
                            </p>
                            {fee ? <p className="text-[12px] text-graphite">Flat fee</p> : null}
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-charcoal">
                          <span className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
                            <span className="font-medium">{lawyer.rating || 0}</span>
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
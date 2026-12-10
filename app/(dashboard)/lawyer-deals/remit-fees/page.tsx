'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, DollarSign, AlertCircle, CheckCircle, Building } from 'lucide-react'
import Link from 'next/link'

interface Transaction {
  id: string
  platform_fee_amount: number
  lawyer_commission_amount: number
  deal_closed_at: string
  settlement_reference: string
  fee_collected: boolean
  fee_remitted: boolean
  property: {
    title: string
    address_line1: string
    city: string
  }
}

export default function RemitFeesPage() {
  const router = useRouter()
  const supabase = createClient()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([])
  const [remittanceReference, setRemittanceReference] = useState('')
  const [remittanceDate, setRemittanceDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    async function fetchPendingRemittances() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      // Get lawyer record
      const { data: lawyer } = await (supabase as any)
        .from('lawyers')
        .select('id')
        .eq('profile_id', user.id)
        .single()

      if (!lawyer) {
        router.push('/lawyers/onboarding')
        return
      }

      // Get transactions that need remittance
      const { data } = await supabase
        .from('transactions')
        .select(`
          id,
          platform_fee_amount,
          lawyer_commission_amount,
          deal_closed_at,
          settlement_reference,
          fee_collected,
          fee_remitted,
          property:properties (
            title,
            address_line1,
            city
          )
        `)
        .or(`buyer_lawyer_id.eq.${lawyer.id},seller_lawyer_id.eq.${lawyer.id}`)
        .eq('status', 'completed')
        .eq('fee_collected', true)
        .eq('fee_remitted', false)
        .order('deal_closed_at', { ascending: true })

      setTransactions((data || []) as unknown as Transaction[])
      setLoading(false)
    }

    fetchPendingRemittances()
  }, [supabase, router])

  const toggleTransaction = (id: string) => {
    setSelectedTransactions(prev =>
      prev.includes(id)
        ? prev.filter(t => t !== id)
        : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedTransactions.length === transactions.length) {
      setSelectedTransactions([])
    } else {
      setSelectedTransactions(transactions.map(t => t.id))
    }
  }

  const selectedTotal = transactions
    .filter(t => selectedTransactions.includes(t.id))
    .reduce((sum, t) => sum + (parseFloat(String(t.platform_fee_amount)) - parseFloat(String(t.lawyer_commission_amount))), 0)

  async function handleSubmitRemittance() {
    if (selectedTransactions.length === 0 || !remittanceReference) return

    setSubmitting(true)

    try {
      // Update selected transactions as remitted
      const { error } = await (supabase
        .from('transactions') as any)
        .update({
          fee_remitted: true,
          fee_remitted_at: remittanceDate,
          remittance_reference: remittanceReference,
          updated_at: new Date().toISOString()
        })
        .in('id', selectedTransactions)

      if (error) {
        alert('Error submitting remittance: ' + error.message)
      } else {
        alert('Remittance submitted successfully!')
        router.push('/lawyer-deals')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-[15px] text-graphite">Loading...</div>
  }

  const panel = 'rounded-[14px] border border-hairline bg-white p-5 md:p-6'

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-3">
        <Link
          href="/lawyer-deals"
          aria-label="Back to your deals"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-charcoal hover:bg-[#f4f4f4]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </Link>
        <div className="min-w-0">
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Send platform fees</h1>
          <p className="mt-1 text-[15px] text-graphite">Record the platform fees you have paid to Propzuri.</p>
        </div>
      </header>

      {transactions.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
          <CheckCircle className="mx-auto h-8 w-8 text-brand-600" aria-hidden />
          <p className="mt-3 text-[16px] font-semibold text-charcoal">Nothing to send</p>
          <p className="mt-1 text-[14px] text-graphite">You have no platform fees waiting to be sent.</p>
          <Link
            href="/lawyer-deals"
            className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
          >
            Back to your deals
          </Link>
        </div>
      ) : (
        <>
          {/* How to pay. Bank details are confirmed with each lawyer directly, never shown here,
              so nobody pays into an account that isn't Propzuri's. */}
          <section className="rounded-[14px] border border-hairline bg-mint p-5">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold text-charcoal">
              <AlertCircle className="h-5 w-5 text-brand-600" aria-hidden />
              How to pay
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-[#4a4a4a]">
              <li>Send fees within 30 days of the deal closing.</li>
              <li>Propzuri confirms its bank details with you directly before your first payment.</li>
              <li>Only pay into an account Propzuri has confirmed with you. If in doubt, check with us first.</li>
              <li>Use your firm name and the deal references as the payment reference.</li>
            </ul>
          </section>

          {/* Deals waiting */}
          <section className={panel}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">Fees waiting</h2>
                <p className="mt-1 text-[14px] text-graphite">Choose the deals this payment covers.</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={selectAll}
                className="h-10 rounded-[10px] border-hairline bg-white font-medium text-charcoal shadow-none hover:bg-[#f4f4f4]"
              >
                {selectedTransactions.length === transactions.length ? 'Clear all' : 'Select all'}
              </Button>
            </div>

            <ul className="mt-4 space-y-3">
              {transactions.map((transaction) => {
                const netAmount = parseFloat(String(transaction.platform_fee_amount)) - parseFloat(String(transaction.lawyer_commission_amount))
                const isSelected = selectedTransactions.includes(transaction.id)
                const daysSinceClosure = Math.floor((Date.now() - new Date(transaction.deal_closed_at).getTime()) / (1000 * 60 * 60 * 24))

                return (
                  <li
                    key={transaction.id}
                    className={`cursor-pointer rounded-[12px] border p-4 transition-colors ${
                      isSelected ? 'border-brand-600 bg-mint' : 'border-hairline hover:bg-[#fafafa]'
                    }`}
                    onClick={() => toggleTransaction(transaction.id)}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleTransaction(transaction.id)}
                        className="mt-1"
                        aria-label={`Include ${transaction.property?.title}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Building className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                          <span className="font-medium text-charcoal">{transaction.property?.title}</span>
                          {daysSinceClosure > 25 && (
                            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[12px] font-semibold text-red-700">
                              {daysSinceClosure} days
                            </span>
                          )}
                          {daysSinceClosure <= 25 && daysSinceClosure > 15 && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[12px] font-semibold text-amber-800">
                              {daysSinceClosure} days
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[13px] text-graphite">
                          {transaction.property?.address_line1}, {transaction.property?.city}
                        </p>
                        <p className="mt-1.5 flex flex-wrap gap-x-4 text-[13px] text-graphite">
                          <span>Closed {new Date(transaction.deal_closed_at).toLocaleDateString()}</span>
                          <span>Ref: {transaction.settlement_reference}</span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[12px] text-graphite">To send</p>
                        <p className="text-[17px] font-bold text-charcoal tabular-nums">R{netAmount.toLocaleString()}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Payment details */}
          <section className={panel}>
            <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">Payment details</h2>
            <p className="mt-1 text-[14px] text-graphite">The reference and date of the payment you made.</p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="remittanceReference">Payment reference *</Label>
                <Input
                  id="remittanceReference"
                  placeholder="e.g., EFT-20241201-001"
                  value={remittanceReference}
                  onChange={(e) => setRemittanceReference(e.target.value)}
                  required
                  className="h-10 rounded-[10px] border-hairline"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="remittanceDate">Payment date *</Label>
                <Input
                  id="remittanceDate"
                  type="date"
                  value={remittanceDate}
                  onChange={(e) => setRemittanceDate(e.target.value)}
                  required
                  className="h-10 rounded-[10px] border-hairline"
                />
              </div>
            </div>

            <div className="mt-5 space-y-1.5 rounded-[12px] bg-[#fafafa] p-4 text-[14px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-graphite">Deals selected</span>
                <span className="font-medium text-charcoal">{selectedTransactions.length} of {transactions.length}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-[16px]">
                <span className="font-semibold text-charcoal">Total paid</span>
                <span className="flex items-center gap-1 font-bold text-charcoal tabular-nums">
                  <DollarSign className="h-4 w-4" aria-hidden />
                  R{selectedTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <Button
              className="mt-5 h-11 w-full rounded-[10px] bg-brand-600 font-semibold text-white hover:bg-brand-700"
              onClick={handleSubmitRemittance}
              disabled={submitting || selectedTransactions.length === 0 || !remittanceReference}
            >
              {submitting ? 'Submitting...' : `Record payment (R${selectedTotal.toLocaleString()})`}
            </Button>

            <p className="mt-3 text-center text-[13px] text-graphite">
              By submitting, you confirm you have paid this amount to Propzuri. Keep your proof of payment.
            </p>
          </section>
        </>
      )}
    </div>
  )
}

'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LawyerDealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const supabase = createClient()
  const [transaction, setTransaction] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    settlementReference: '',
    dealClosedDate: new Date().toISOString().split('T')[0],
    feeCollected: false,
    notes: ''
  })

  useEffect(() => {
    async function fetchTransaction() {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        property:properties (
          id,
          title,
          price,
          address_line1,
          city,
          province,
          country:countries (
            currency,
            currency_symbol
          )
        ),
        buyer:buyer_id (
          id,
          full_name,
          email,
          phone
        ),
        seller:seller_id (
          id,
          full_name,
          email,
          phone
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching transaction:', error)
    } else {
      setTransaction(data)
    }
    setLoading(false)
    }
    fetchTransaction()
  }, [id, supabase])

  async function handleMarkAsClosed() {
    setSubmitting(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      const { error } = await (supabase
        .from('transactions') as any)
        .update({
          status: 'completed',
          settlement_reference: formData.settlementReference,
          deal_closed_at: formData.dealClosedDate,
          deal_closed_by: user?.id,
          fee_collected: formData.feeCollected,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (error) {
        alert('Error updating transaction: ' + error.message)
      } else {
        alert('Deal marked as closed successfully!')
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

  if (!transaction) {
    return (
      <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
        <p className="text-[16px] font-semibold text-charcoal">Deal not found</p>
        <Link href="/lawyer-deals" className="mt-3 inline-block text-[14px] font-semibold text-brand-700 hover:underline">
          Back to your deals
        </Link>
      </div>
    )
  }

  const isCompleted = transaction.status === 'completed'
  const fee = parseFloat(transaction.platform_fee_amount || 0) || 0
  const commission = parseFloat(transaction.lawyer_commission_amount || 0) || 0
  const net = fee - commission
  // Deals started during the free launch carry no platform fee
  const isFree = fee <= 0
  const rand = (n: number) => `R${n.toLocaleString()}`
  const statusText = (status: string) => {
    const t = (status || '').replace(/_/g, ' ')
    return t.charAt(0).toUpperCase() + t.slice(1)
  }

  const panel = 'rounded-[14px] border border-hairline bg-white p-5 md:p-6'
  const term = 'text-[13px] text-graphite'
  const value = 'font-medium text-charcoal'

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
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Deal details</h1>
          <p className="mt-1 text-[15px] text-graphite">Close the deal and report the platform fee.</p>
        </div>
      </header>

      {/* Deal */}
      <section className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold text-charcoal">{transaction.property?.title}</h2>
            <p className="text-[14px] text-graphite">
              {transaction.property?.address_line1}, {transaction.property?.city}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${isCompleted ? 'bg-mint text-brand-700' : 'bg-[#f4f4f4] text-charcoal'}`}
          >
            {statusText(transaction.status)}
          </span>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-[15px] font-semibold text-charcoal">Property and fee</h3>
            <dl className="space-y-2.5 text-[14px]">
              <div>
                <dt className={term}>Property value</dt>
                <dd className={value}>{rand(parseFloat(transaction.property?.price || 0) || 0)}</dd>
              </div>
              <div>
                <dt className={term}>Platform fee</dt>
                <dd className="text-[16px] font-semibold text-charcoal">{isFree ? 'Free (launch offer)' : rand(fee)}</dd>
              </div>
              {isFree ? (
                <p className="rounded-[10px] bg-mint px-3 py-2 text-[13px] text-brand-700">
                  This deal started during our free launch: there is no fee to collect and no commission.
                </p>
              ) : (
                <div className="space-y-1 rounded-[10px] bg-[#fafafa] px-3 py-2 text-[13px]">
                  <div className="flex justify-between gap-4">
                    <span className="text-graphite">Your commission (10%)</span>
                    <span className="font-medium text-charcoal">{rand(commission)}</span>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-hairline pt-1">
                    <span className="font-semibold text-charcoal">To send to Propzuri (90%)</span>
                    <span className="font-bold text-charcoal">{rand(net)}</span>
                  </div>
                </div>
              )}
            </dl>
          </div>

          <div>
            <h3 className="mb-3 text-[15px] font-semibold text-charcoal">Parties</h3>
            <dl className="space-y-3 text-[14px]">
              <div className="min-w-0">
                <dt className={term}>Buyer</dt>
                <dd className={value}>{transaction.buyer?.full_name}</dd>
                <dd className="truncate text-[13px] text-graphite">{transaction.buyer?.email}</dd>
              </div>
              <div className="min-w-0">
                <dt className={term}>Seller</dt>
                <dd className={value}>{transaction.seller?.full_name}</dd>
                <dd className="truncate text-[13px] text-graphite">{transaction.seller?.email}</dd>
              </div>
            </dl>
          </div>
        </div>

        {isCompleted && (
          <div className="mt-5 rounded-[12px] bg-mint p-4">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-brand-700">
              <CheckCircle className="h-5 w-5" aria-hidden />
              Deal closed
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-[14px]">
              <div>
                <dt className={term}>Closed</dt>
                <dd className={value}>
                  {transaction.deal_closed_at ? new Date(transaction.deal_closed_at).toLocaleDateString() : 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt className={term}>Settlement reference</dt>
                <dd className={value}>{transaction.settlement_reference || 'None'}</dd>
              </div>
              <div>
                <dt className={term}>Fee collected</dt>
                <dd className={value}>{isFree ? 'No fee (launch offer)' : transaction.fee_collected ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt className={term}>Fee sent to Propzuri</dt>
                <dd className={value}>{isFree ? 'Nothing to send' : transaction.fee_remitted ? 'Yes' : 'Not yet'}</dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Close the deal */}
      {!isCompleted && (
        <section className={panel}>
          <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">Report the deal as closed</h2>
          <p className="mt-1 text-[14px] text-graphite">Mark the transfer as completed and confirm the platform fee.</p>

          <div className="mt-5 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="settlementReference">Settlement reference number *</Label>
              <Input
                id="settlementReference"
                placeholder="e.g., DEED-2024-12345"
                value={formData.settlementReference}
                onChange={(e) => setFormData({ ...formData, settlementReference: e.target.value })}
                required
                className="h-10 rounded-[10px] border-hairline"
              />
              <p className="text-[13px] text-graphite">The deed or settlement reference number.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dealClosedDate">Date the deal closed *</Label>
              <Input
                id="dealClosedDate"
                type="date"
                value={formData.dealClosedDate}
                onChange={(e) => setFormData({ ...formData, dealClosedDate: e.target.value })}
                required
                className="h-10 rounded-[10px] border-hairline"
              />
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="feeCollected"
                checked={formData.feeCollected}
                onCheckedChange={(checked) => setFormData({ ...formData, feeCollected: checked as boolean })}
                className="mt-0.5"
              />
              <Label htmlFor="feeCollected" className="text-[14px] font-normal leading-relaxed text-charcoal">
                {isFree ? (
                  <>I confirm this deal started during the free launch, so there is no platform fee to collect or send.</>
                ) : (
                  <>
                    I confirm the platform fee of {rand(fee)} was collected from the seller. I will send {rand(net)} (90%) to
                    Propzuri within 30 days and keep {rand(commission)} (10%) as my commission.
                  </>
                )}
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Anything else about closing this deal"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="rounded-[10px] border-hairline"
              />
            </div>

            {!isFree && (
              <div className="rounded-[12px] bg-[#fafafa] p-4">
                <h3 className="text-[15px] font-semibold text-charcoal">Before you submit</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-[#4a4a4a]">
                  <li>The platform fee is {rand(fee)}.</li>
                  <li>Your commission is 10% ({rand(commission)}).</li>
                  <li>Send the remaining 90% ({rand(net)}) to Propzuri within 30 days.</li>
                  <li>Keep proof that you collected the fee.</li>
                  <li>Late payments can lead to account restrictions.</li>
                </ul>
              </div>
            )}

            <Button
              className="h-11 w-full rounded-[10px] bg-brand-600 font-semibold text-white hover:bg-brand-700"
              onClick={handleMarkAsClosed}
              disabled={submitting || !formData.settlementReference || !formData.feeCollected}
            >
              {submitting ? 'Submitting...' : 'Mark deal as closed'}
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}

'use client'

import { use, useState, useEffect, useCallback } from 'react'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import { TransferTimeline, TransferUpdateForm } from '@/components/transactions/transfer-progress'
import type { TransferUpdate } from '@/lib/transfer/stages'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LawyerDealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [supabase] = useState(() => createClient())
  const [transaction, setTransaction] = useState<any>(null)
  const [updates, setUpdates] = useState<TransferUpdate[]>([])
  const [loading, setLoading] = useState(true)

  const loadUpdates = useCallback(async () => {
    const { data } = await (supabase as any)
      .from('transaction_updates')
      .select('id, stage, note, created_at, lawyer:lawyers(firm_name)')
      .eq('transaction_id', id)
      .order('created_at', { ascending: false })
    setUpdates(data || [])
  }, [id, supabase])

  useEffect(() => {
    loadUpdates()
  }, [loadUpdates])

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
          <p className="mt-1 text-[15px] text-graphite">Keep the buyer and seller up to date as the transfer moves.</p>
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
            <h3 className="mb-3 text-[15px] font-semibold text-charcoal">Property</h3>
            <dl className="space-y-2.5 text-[14px]">
              <div>
                <dt className={term}>Property value</dt>
                <dd className={value}>{rand(parseFloat(transaction.property?.price || 0) || 0)}</dd>
              </div>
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
            </dl>
          </div>
        )}
      </section>

      {/* Transfer progress */}
      <section className={panel}>
        <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">Transfer progress</h2>
        <p className="mt-1 text-[14px] text-graphite">
          Post each step as the transfer moves. The buyer and seller get a notification and an email. Marking it
          registered completes the deal.
        </p>
        {!isCompleted && (
          <div className="mt-5 border-b border-hairline pb-5">
            <TransferUpdateForm
              transactionId={transaction.id}
              updates={updates}
              onPosted={async () => {
                await loadUpdates()
                const { data } = await (supabase as any).from('transactions').select('status, deal_closed_at').eq('id', id).single()
                if (data) setTransaction((t: any) => ({ ...t, ...data }))
              }}
            />
          </div>
        )}
        <div className="mt-5">
          <TransferTimeline updates={updates} />
        </div>
      </section>
    </div>
  )
}

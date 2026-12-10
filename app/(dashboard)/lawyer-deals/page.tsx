import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatPrice } from '@/lib/utils/format'
import { CheckCircle, Clock, DollarSign, FileText } from 'lucide-react'
import Link from 'next/link'

export default async function LawyerDealsPage() {
  const supabase = await createClient()

  // Check if user is authenticated and is a lawyer
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single<{ user_type: string }>()

  if (profile?.user_type !== 'lawyer') {
    redirect('/dashboard')
  }

  // Get lawyer record
  const { data: lawyer } = await (supabase as any)
    .from('lawyers')
    .select('*')
    .eq('profile_id', user.id)
    .single()

  if (!lawyer) {
    redirect('/lawyers/onboarding')
  }

  // Get all transactions where this lawyer is involved
  const { data: transactions } = await supabase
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
      ),
      buyer_lawyer:buyer_lawyer_id (
        id,
        firm_name
      ),
      seller_lawyer:seller_lawyer_id (
        id,
        firm_name
      )
    `)
    .or(`buyer_lawyer_id.eq.${lawyer.id},seller_lawyer_id.eq.${lawyer.id}`)
    .order('created_at', { ascending: false })

  // Separate active and closed deals
  const activeDeals = transactions?.filter((t: any) => t.status === 'in_progress' || t.status === 'pending') || []
  const closedDeals = transactions?.filter((t: any) => t.status === 'completed') || []
  const pendingFeeRemittance = closedDeals.filter((t: any) => t.fee_collected && !t.fee_remitted) || []

  // Calculate totals
  const totalPlatformFeesCollected = closedDeals
    .filter((t: any) => t.fee_collected)
    .reduce((sum: number, t: any) => sum + (parseFloat(String(t.platform_fee_amount)) || 0), 0)

  const totalCommissionEarned = closedDeals
    .filter((t: any) => t.fee_collected)
    .reduce((sum: number, t: any) => sum + (parseFloat(String(t.lawyer_commission_amount)) || 0), 0)

  const totalFeesRemitted = closedDeals
    .filter((t: any) => t.fee_remitted)
    .reduce((sum: number, t: any) => sum + (parseFloat(String(t.platform_fee_amount)) - parseFloat(String(t.lawyer_commission_amount || 0))), 0)

  const netAmountDue = totalPlatformFeesCollected - totalCommissionEarned
  const outstandingBalance = netAmountDue - totalFeesRemitted

  // Deals started during the free launch carry no platform fee
  const feeText = (amount: unknown) => {
    const n = parseFloat(String(amount || 0)) || 0
    return n > 0 ? `R${n.toLocaleString()}` : 'Free (launch offer)'
  }
  const statusText = (status: string) => {
    const s = (status || '').replace(/_/g, ' ')
    return s.charAt(0).toUpperCase() + s.slice(1)
  }

  const stats = [
    { label: 'Active deals', value: String(activeDeals.length), note: 'In progress', icon: Clock },
    { label: 'Closed deals', value: String(closedDeals.length), note: 'Completed', icon: CheckCircle },
    {
      label: 'Fees collected',
      value: `R${totalPlatformFeesCollected.toLocaleString()}`,
      note: totalPlatformFeesCollected > 0 ? 'Platform fees collected' : 'No fees during our launch',
      icon: DollarSign,
    },
    {
      label: 'Your commission',
      value: `R${totalCommissionEarned.toLocaleString()}`,
      note: totalCommissionEarned > 0 ? 'Your 10%, you keep this' : 'No commission during launch',
      icon: DollarSign,
    },
    {
      label: 'To send to Propzuri',
      value: `R${outstandingBalance.toLocaleString()}`,
      note: pendingFeeRemittance.length > 0 ? `${pendingFeeRemittance.length} deals waiting (90%)` : 'Nothing owed',
      icon: FileText,
    },
  ]

  const sectionTitle = 'mb-3 text-[20px] font-bold text-charcoal md:text-[22px]'
  const empty = 'rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center text-[14px] text-graphite'
  const pill = 'rounded-full px-2 py-0.5 text-[12px] font-medium'

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Your deals</h1>
        <p className="mt-1 text-[15px] text-graphite">Deals you are handling, closed deals and platform fees.</p>
      </header>

      {/* Numbers */}
      <section aria-label="Deal numbers" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="rounded-[14px] border border-hairline bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-medium text-charcoal">{label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint">
                <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold leading-none text-charcoal tabular-nums">{value}</p>
            <p className="mt-1.5 text-[13px] text-graphite">{note}</p>
          </div>
        ))}
      </section>

      {/* Fees to send */}
      {pendingFeeRemittance.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-amber-200 bg-amber-50 p-5">
          <div>
            <p className="text-[15px] font-semibold text-amber-900">Platform fees to send</p>
            <p className="mt-0.5 text-[14px] text-amber-900">
              {pendingFeeRemittance.length} closed {pendingFeeRemittance.length === 1 ? 'deal has' : 'deals have'} fees to send to Propzuri.
            </p>
          </div>
          <Link
            href="/lawyer-deals/remit-fees"
            className="inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
          >
            Submit remittance
          </Link>
        </section>
      )}

      {/* Active deals */}
      <section aria-labelledby="active-deals">
        <h2 id="active-deals" className={sectionTitle}>Active deals</h2>
        {activeDeals.length === 0 ? (
          <div className={empty}>No active deals at the moment.</div>
        ) : (
          <ul className="space-y-3">
            {activeDeals.map((transaction: any) => (
              <li key={transaction.id} className="rounded-[14px] border border-hairline bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-charcoal">{transaction.property?.title}</h3>
                      <span className={`${pill} bg-[#f4f4f4] text-charcoal`}>{statusText(transaction.status)}</span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-graphite">
                      {transaction.property?.address_line1}, {transaction.property?.city}
                    </p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px]">
                      <div>
                        <dt className="text-[13px] text-graphite">Property value</dt>
                        <dd className="font-medium text-charcoal">
                          {formatPrice(transaction.property?.price, transaction.property?.country?.currency)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[13px] text-graphite">Platform fee</dt>
                        <dd className="font-medium text-charcoal">{feeText(transaction.platform_fee_amount)}</dd>
                      </div>
                      <div>
                        <dt className="text-[13px] text-graphite">Buyer</dt>
                        <dd className="font-medium text-charcoal">{transaction.buyer?.full_name}</dd>
                      </div>
                      <div>
                        <dt className="text-[13px] text-graphite">Seller</dt>
                        <dd className="font-medium text-charcoal">{transaction.seller?.full_name}</dd>
                      </div>
                    </dl>
                  </div>
                  <Link
                    href={`/lawyer-deals/${transaction.id}`}
                    className="inline-flex h-10 shrink-0 items-center rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal hover:bg-[#f4f4f4]"
                  >
                    View deal
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Closed deals */}
      <section aria-labelledby="closed-deals">
        <h2 id="closed-deals" className={sectionTitle}>Completed deals</h2>
        {closedDeals.length === 0 ? (
          <div className={empty}>No completed deals yet.</div>
        ) : (
          <ul className="space-y-3">
            {closedDeals.map((transaction: any) => (
              <li key={transaction.id} className="rounded-[14px] border border-hairline bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[15px] font-semibold text-charcoal">{transaction.property?.title}</h3>
                  <span className={`${pill} bg-mint text-brand-700`}>Completed</span>
                  {transaction.fee_collected && <span className={`${pill} bg-[#f4f4f4] text-charcoal`}>Fee collected</span>}
                  {transaction.fee_remitted && <span className={`${pill} bg-[#f4f4f4] text-charcoal`}>Fee sent</span>}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] sm:grid-cols-3">
                  <div>
                    <dt className="text-[13px] text-graphite">Platform fee</dt>
                    <dd className="font-medium text-charcoal">{feeText(transaction.platform_fee_amount)}</dd>
                  </div>
                  <div>
                    <dt className="text-[13px] text-graphite">Closed</dt>
                    <dd className="font-medium text-charcoal">
                      {transaction.deal_closed_at ? new Date(transaction.deal_closed_at).toLocaleDateString() : 'Not recorded'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[13px] text-graphite">Reference</dt>
                    <dd className="font-medium text-charcoal">{transaction.settlement_reference || 'None'}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

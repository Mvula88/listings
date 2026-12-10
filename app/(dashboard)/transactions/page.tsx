import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDate } from '@/lib/utils/format'
import Link from 'next/link'
import { ArrowRight, FileText, Users, DollarSign, Clock } from 'lucide-react'

export default async function TransactionsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get user profile to check role
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single<{ user_type: string }>()

  // Get user's transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select(`
      *,
      property:properties (
        id,
        title,
        price,
        city,
        property_images (
          url
        )
      ),
      buyer:profiles!buyer_id (
        full_name
      ),
      seller:profiles!seller_id (
        full_name
      ),
      lawyer_buyer:lawyers!lawyer_buyer_id (
        firm_name
      ),
      lawyer_seller:lawyers!lawyer_seller_id (
        firm_name
      )
    `)
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const statusStyles: Record<string, { label: string; className: string }> = {
    initiated: { label: 'Started', className: 'bg-[#f2f2f2] text-charcoal' },
    lawyers_selected: { label: 'Lawyers selected', className: 'bg-mint text-brand-700' },
    in_progress: { label: 'In progress', className: 'bg-mint text-brand-700' },
    pending_payment: { label: 'Payment due', className: 'bg-amber-50 text-amber-800' },
    completed: { label: 'Completed', className: 'bg-brand-600 text-white' },
    cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700' },
  }

  const getStatusBadge = (status: string) => {
    const style = statusStyles[status] ?? {
      label: status.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
      className: 'bg-[#f2f2f2] text-charcoal',
    }
    return (
      <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium ${style.className}`}>
        {style.label}
      </span>
    )
  }

  const primaryButton =
    'inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-700'
  const secondaryButton =
    'inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4]'

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Your deals</h1>
        <p className="mt-1 text-[15px] text-graphite">Follow each sale from agreed price to transfer.</p>
      </header>

      {transactions && transactions.length > 0 ? (
        <ul className="space-y-3">
          {transactions.map((transaction: any) => {
            const userRole = transaction.buyer_id === user.id ? 'buyer' : 'seller'
            const otherParty = userRole === 'buyer' ? transaction.seller : transaction.buyer
            const yourLawyer =
              userRole === 'buyer' ? transaction.lawyer_buyer?.firm_name : transaction.lawyer_seller?.firm_name

            const facts = [
              { icon: DollarSign, label: 'Price', value: formatPrice(transaction.agreed_price || transaction.property?.price) },
              { icon: Users, label: userRole === 'buyer' ? 'Seller' : 'Buyer', value: otherParty?.full_name || 'Not shown' },
              { icon: FileText, label: 'Your lawyer', value: yourLawyer || 'Not selected yet' },
              { icon: Clock, label: 'Started', value: formatDate(transaction.created_at) },
            ]

            return (
              <li key={transaction.id} className="rounded-[14px] border border-hairline bg-white p-4 md:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-[17px] font-semibold text-charcoal">
                      {transaction.property?.title || 'Property'}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-graphite">
                      {[transaction.property?.city, `Deal #${transaction.id.slice(0, 8)}`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {getStatusBadge(transaction.status)}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex min-w-0 items-start gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint">
                        <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[12px] text-graphite">{label}</dt>
                        <dd className="truncate text-[14px] font-medium text-charcoal">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Link href={`/transactions/${transaction.id}`} className={secondaryButton}>
                    View details
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>

                  {transaction.status === 'initiated' && (
                    <Link href={`/transactions/${transaction.id}/select-lawyers`} className={primaryButton}>
                      Choose your lawyer
                    </Link>
                  )}

                  {transaction.status === 'pending_payment' && (
                    <Link href={`/transactions/${transaction.id}/payment`} className={primaryButton}>
                      Make payment
                    </Link>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
          <p className="text-[16px] font-semibold text-charcoal">No deals yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">
            {profile?.user_type === 'seller'
              ? 'When you accept an offer on one of your listings, the deal shows up here.'
              : 'When a seller accepts your offer, the deal shows up here.'}
          </p>
          {profile?.user_type === 'buyer' && (
            <Link
              href="/browse"
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              Browse properties
            </Link>
          )}
          {profile?.user_type === 'seller' && (
            <Link
              href="/properties/new"
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              List a property
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

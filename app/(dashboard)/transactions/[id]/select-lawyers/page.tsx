import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { LawyerSelectionForm } from '@/components/transactions/lawyer-selection-form'
import { formatPrice } from '@/lib/utils/format'
import { CheckCircle, AlertCircle } from 'lucide-react'

export default async function SelectLawyersPage(props: {
  params: Promise<{ id: string }>
}) {
  const params = await props.params
  const { id } = params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get transaction details
  const { data: transaction } = await (supabase as any)
    .from('transactions')
    .select(`
      *,
      property:properties (
        id,
        title,
        price,
        currency,
        city,
        province,
        country_id
      ),
      buyer:profiles!buyer_id (
        id,
        full_name
      ),
      seller:profiles!seller_id (
        id,
        full_name
      ),
      lawyer_buyer:lawyers!lawyer_buyer_id (
        id,
        firm_name,
        flat_fee_buyer
      ),
      lawyer_seller:lawyers!lawyer_seller_id (
        id,
        firm_name,
        flat_fee_seller
      )
    `)
    .eq('id', id)
    .single()

  if (!transaction) {
    notFound()
  }

  // Check if user is part of this transaction
  const userRole = transaction.buyer_id === user.id ? 'buyer' : 
                   transaction.seller_id === user.id ? 'seller' : null

  if (!userRole) {
    notFound()
  }

  // Get available lawyers
  const { data: lawyers } = await (supabase as any)
    .from('lawyers')
    .select(`
      *,
      profile:profiles!profile_id (
        full_name,
        avatar_url
      )
    `)
    .eq('country_id', transaction.property.country_id)
    .eq('verified', true)
    .eq('available', true)
    .order('rating', { ascending: false, nullsFirst: false })
    .limit(200)

  // Check if user has already selected a lawyer
  const userLawyer = userRole === 'buyer' ? transaction.lawyer_buyer : transaction.lawyer_seller
  const otherPartyLawyer = userRole === 'buyer' ? transaction.lawyer_seller : transaction.lawyer_buyer
  const otherPartyName = userRole === 'buyer' ? transaction.seller?.full_name : transaction.buyer?.full_name

  const panel = 'rounded-[14px] border border-hairline bg-white p-4 md:p-5'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Choose your conveyancer</h1>
        <p className="mt-1 text-[15px] text-graphite">Pick a verified lawyer to handle your side of the transfer.</p>
      </header>

      {/* Deal summary */}
      <section className={panel}>
        <h2 className="mb-4 text-[17px] font-semibold text-charcoal">Deal summary</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-[12px] text-graphite">Property</dt>
            <dd className="text-[15px] font-medium text-charcoal">{transaction.property.title}</dd>
            <dd className="text-[13px] text-graphite">
              {[transaction.property.city, transaction.property.province].filter(Boolean).join(', ')}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-graphite">Agreed price</dt>
            <dd className="text-[18px] font-bold text-charcoal tabular-nums">
              {transaction.agreed_price != null ? formatPrice(transaction.agreed_price, transaction.property?.currency || 'NAD') : 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-graphite">You are the</dt>
            <dd className="text-[15px] font-medium capitalize text-charcoal">{userRole}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-graphite">Other party</dt>
            <dd className="text-[15px] font-medium text-charcoal">{otherPartyName || 'Not shown'}</dd>
          </div>
        </dl>
      </section>

      {/* Status messages */}
      {userLawyer && (
        <p role="status" className="flex items-start gap-2.5 rounded-[12px] border border-brand-200 bg-mint p-4 text-[14px] text-charcoal">
          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
          <span>
            You chose <strong>{userLawyer.firm_name}</strong> as your conveyancer. They will contact you to start the
            transfer.
          </span>
        </p>
      )}

      {otherPartyLawyer && !userLawyer && (
        <p role="status" className="flex items-start gap-2.5 rounded-[12px] border border-hairline bg-[#faf9f6] p-4 text-[14px] text-charcoal">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
          <span>
            The {userRole === 'buyer' ? 'seller' : 'buyer'} has chosen their conveyancer. Choose yours to move the deal
            forward.
          </span>
        </p>
      )}

      {!userLawyer && (
        <>
          <section className={panel}>
            <h2 className="text-[17px] font-semibold text-charcoal">What a conveyancer does</h2>
            <p className="mt-0.5 text-[14px] text-graphite">They handle the legal side of the transfer for you.</p>
            <ul className="mt-4 space-y-2 text-[14px] text-charcoal">
              {[
                'Prepares and checks the legal documents',
                'Does the property searches and checks',
                'Registers the transfer of ownership at the Deeds Office',
                'Makes sure every legal requirement is met',
                'You agree the conveyancing fee directly with your lawyer',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <LawyerSelectionForm lawyers={lawyers || []} transaction={transaction} userRole={userRole} />
        </>
      )}
    </div>
  )
}

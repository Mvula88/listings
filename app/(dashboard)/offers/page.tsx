import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getMyOffers } from '@/lib/actions/offers'
import { OfferCard } from '@/components/offers/offer-card'
import { Clock, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react'
import { StatStrip } from '@/components/dashboard/stat-strip'

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab: tabParam } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user profile to determine role
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single<{ user_type: string }>()

  const userType = profile?.user_type || 'buyer'

  // Get offers as buyer and seller
  const { offers: buyerOffers } = await getMyOffers('buyer')
  const { offers: sellerOffers } = await getMyOffers('seller')

  // Count by status
  const buyerPending = buyerOffers.filter((o: any) => o.status === 'pending' || o.status === 'countered').length
  const buyerAccepted = buyerOffers.filter((o: any) => o.status === 'accepted').length
  const sellerPending = sellerOffers.filter((o: any) => o.status === 'pending').length
  const sellerTotal = sellerOffers.length

  // Open the tab a notification asked for; otherwise the side with offers waiting, then the role
  const initialTab =
    tabParam === 'received' || tabParam === 'made'
      ? tabParam
      : sellerPending > 0 && buyerPending === 0
        ? 'received'
        : buyerPending > 0 && sellerPending === 0
          ? 'made'
          : userType === 'seller' ? 'received' : 'made'

  const stats = [
    {
      label: userType === 'seller' ? 'Pending offers' : 'Your active offers',
      value: userType === 'seller' ? sellerPending : buyerPending,
      note: 'Waiting for a reply',
      icon: Clock,
    },
    { label: 'Accepted offers', value: buyerAccepted, note: 'Moving on to a deal', icon: CheckCircle },
    { label: 'Offers made', value: buyerOffers.length, note: 'As a buyer', icon: TrendingUp },
    { label: 'Offers received', value: sellerTotal, note: 'As a seller', icon: TrendingDown },
  ]

  const tabTrigger =
    'gap-2 rounded-none border-b-2 border-transparent bg-transparent px-0 pb-2.5 pt-1 text-[14px] font-medium text-graphite shadow-none data-[state=active]:border-charcoal data-[state=active]:bg-transparent data-[state=active]:text-charcoal data-[state=active]:shadow-none'

  const emptyState = (title: string, text: string, cta?: { href: string; label: string }) => (
    <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
      <p className="text-[16px] font-semibold text-charcoal">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">{text}</p>
      {cta && (
        <Link
          href={cta.href}
          className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
        >
          {cta.label}
        </Link>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Offers</h1>
        <p className="mt-1 text-[15px] text-graphite">Offers you made and offers on your properties.</p>
      </header>

      {/* Numbers */}
      <StatStrip label="Offer numbers" stats={stats} />

      {/* Offers */}
      <Tabs key={initialTab} defaultValue={initialTab}>
        <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-hairline bg-transparent p-0">
          <TabsTrigger value="made" className={tabTrigger}>
            Offers made ({buyerOffers.length})
          </TabsTrigger>
          <TabsTrigger value="received" className={tabTrigger}>
            Offers received ({sellerOffers.length})
          </TabsTrigger>
        </TabsList>

        {/* Offers made (as buyer) */}
        <TabsContent value="made" className="mt-5">
          {buyerOffers.length === 0 ? (
            emptyState('No offers yet', 'Find a property you like and make an offer. It will show up here.', {
              href: '/dashboard',
              label: 'Browse properties',
            })
          ) : (
            <div className="space-y-3">
              {buyerOffers.map((offer: any) => (
                <OfferCard key={offer.id} offer={offer} role="buyer" />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Offers received (as seller) */}
        <TabsContent value="received" className="mt-5">
          {sellerOffers.length === 0 ? (
            emptyState('No offers received', 'When buyers make offers on your properties, they show up here.')
          ) : (
            <div className="space-y-3">
              {sellerOffers.map((offer: any) => (
                <OfferCard key={offer.id} offer={offer} role="seller" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

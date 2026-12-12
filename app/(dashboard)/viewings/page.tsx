import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getMyViewings } from '@/lib/actions/viewings'
import { ViewingCard } from '@/components/viewings/viewing-card'
import { Calendar, Clock, CheckCircle, Eye } from 'lucide-react'

export default async function ViewingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab: tabParam } = await searchParams
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError) {
      console.error('Auth error:', authError)
    }

    if (!user) {
      redirect('/login')
    }

    // Get user profile to determine role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single<{ user_type: string }>()

    if (profileError) {
      console.error('Profile error:', profileError)
    }

    const userType = profile?.user_type || 'buyer'

    // Get viewings as buyer and seller with error handling
    let buyerViewings: any[] = []
    let sellerViewings: any[] = []

    try {
      const buyerResult = await getMyViewings('buyer')
      buyerViewings = buyerResult.viewings || []
    } catch (err) {
      console.error('Error fetching buyer viewings:', err)
    }

    try {
      const sellerResult = await getMyViewings('seller')
      sellerViewings = sellerResult.viewings || []
    } catch (err) {
      console.error('Error fetching seller viewings:', err)
    }

    // Count by status
    const buyerPending = buyerViewings.filter((v: any) => v.status === 'pending').length
    const buyerConfirmed = buyerViewings.filter((v: any) => v.status === 'confirmed').length
    const sellerPending = sellerViewings.filter((v: any) => v.status === 'pending').length
    const sellerConfirmed = sellerViewings.filter((v: any) => v.status === 'confirmed').length

    // Open the tab a notification asked for; otherwise the side with requests waiting, then the role
    const initialTab =
      tabParam === 'seller' || tabParam === 'buyer'
        ? tabParam
        : sellerPending > 0 && buyerPending === 0
          ? 'seller'
          : buyerPending > 0 && sellerPending === 0
            ? 'buyer'
            : userType === 'seller' ? 'seller' : 'buyer'

    const stats = [
      {
        label: userType === 'seller' ? 'Viewing requests' : 'Requested',
        value: userType === 'seller' ? sellerPending : buyerPending,
        note: 'Waiting for a reply',
        icon: Clock,
      },
      {
        label: 'Confirmed',
        value: userType === 'seller' ? sellerConfirmed : buyerConfirmed,
        note: 'Upcoming viewings',
        icon: CheckCircle,
      },
      { label: 'As a buyer', value: buyerViewings.length, note: 'Viewings you asked for', icon: Eye },
      { label: 'As a seller', value: sellerViewings.length, note: 'Requests for your properties', icon: Calendar },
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
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Viewings</h1>
          <p className="mt-1 text-[15px] text-graphite">Viewings you asked for and requests for your properties.</p>
        </header>

        {/* Numbers */}
        <section aria-label="Viewing numbers" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="rounded-[14px] border border-hairline bg-white p-4 md:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-medium text-charcoal">{label}</p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint">
                  <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
                </span>
              </div>
              <p className="mt-3 text-[28px] font-bold leading-none text-charcoal tabular-nums">{value}</p>
              <p className="mt-1.5 text-[13px] text-graphite">{note}</p>
            </div>
          ))}
        </section>

        <Tabs key={initialTab} defaultValue={initialTab}>
          <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-hairline bg-transparent p-0">
            <TabsTrigger value="buyer" className={tabTrigger}>
              As a buyer ({buyerViewings.length})
            </TabsTrigger>
            <TabsTrigger value="seller" className={tabTrigger}>
              As a seller ({sellerViewings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buyer" className="mt-5">
            {buyerViewings.length === 0 ? (
              emptyState('No viewings yet', 'Ask to view a property you like. Your requests show up here.', {
                href: '/browse',
                label: 'Browse properties',
              })
            ) : (
              <div className="space-y-3">
                {buyerViewings.map((viewing: any) => (
                  <ViewingCard key={viewing.id} viewing={viewing} role="buyer" />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="seller" className="mt-5">
            {sellerViewings.length === 0 ? (
              emptyState('No viewing requests', 'When buyers ask to view your properties, the requests show up here.')
            ) : (
              <div className="space-y-3">
                {sellerViewings.map((viewing: any) => (
                  <ViewingCard key={viewing.id} viewing={viewing} role="seller" />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    )
  } catch (error) {
    console.error('ViewingsPage error:', error)
    return (
      <div className="space-y-6">
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Viewings</h1>
        <div className="rounded-[14px] border border-hairline bg-white px-6 py-12 text-center">
          <p className="text-[14px] text-graphite">We couldn&apos;t load your viewings. Please try again in a moment.</p>
        </div>
      </div>
    )
  }
}

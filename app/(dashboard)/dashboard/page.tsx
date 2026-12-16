import Link from 'next/link'
import {
  Building,
  ChevronRight,
  FileText,
  Heart,
  MessageSquare,
  PlusCircle,
  Search,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { StatStrip } from '@/components/dashboard/stat-strip'
import { getBrowseListings, type BrowseParams } from '@/lib/data/browse-listings'
import { PropertyFilters } from '@/components/properties/property-filters'
import { SortSelect } from '@/components/properties/sort-select'
import { MobileSearch } from '@/components/home/mobile-search'
import { CategoryTabs } from '@/components/home/category-tabs'
import { ListingCard } from '@/components/home/listing-card'

// Dashboard home, in the homepage style: plain welcome, flat stat cards,
// quick links and the user's real recent activity (no placeholder events).

type Activity = { key: string; when: string; icon: LucideIcon; title: string; detail: string; href: string }

const label = (status: string) => {
  const s = status.replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const dateText = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(iso))

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<BrowseParams>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, email, phone')
    .eq('id', user.id)
    .single<{ full_name: string; user_type: string; [key: string]: any }>()

  const role = profile?.user_type || 'buyer'
  const isSeller = role === 'seller'
  const isLawyer = role === 'lawyer'
  const firstName = profile?.full_name?.trim().split(/\s+/)[0]

  const [propertiesRes, inquiriesRes, transactionsRes, favoritesRes, offersWaitingRes] = await Promise.all([
    supabase.from('properties').select('id', { count: 'exact', head: true }).eq('seller_id', user.id),
    supabase
      .from('inquiries')
      .select('id, status, created_at, seller_id, property:properties(title, city)')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('transactions')
      .select('id, status, created_at, buyer_id, seller_id, lawyer_buyer_id, lawyer_seller_id, property:properties(title, city)')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('property_favorites').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    // Offers waiting for an answer: pending offers on your listings, and counter offers sent back to you
    supabase
      .from('property_offers')
      .select('id', { count: 'exact', head: true })
      .or(`and(seller_id.eq.${user.id},status.eq.pending),and(buyer_id.eq.${user.id},status.eq.countered)`),
  ])

  // Lawyers: the deals where a buyer or seller chose them
  let lawyerDeals: any[] = []
  let lawyerId: string | null = null
  if (isLawyer) {
    const { data: lawyerRow } = await (supabase as any).from('lawyers').select('id').eq('profile_id', user.id).maybeSingle()
    if (lawyerRow?.id) {
      lawyerId = lawyerRow.id
      const { data } = await (supabase as any)
        .from('transactions')
        .select('id, status, created_at, buyer_id, seller_id, lawyer_buyer_id, lawyer_seller_id, property:properties(title, city)')
        .or(`lawyer_buyer_id.eq.${lawyerRow.id},lawyer_seller_id.eq.${lawyerRow.id}`)
        .order('created_at', { ascending: false })
        .limit(50)
      lawyerDeals = data || []
    }
  }
  const lawyerActive = lawyerDeals.filter((t) => t.status !== 'completed' && t.status !== 'cancelled')
  const lawyerClients = new Set(lawyerDeals.flatMap((t) => [t.buyer_id, t.seller_id]).filter(Boolean)).size

  const inquiries = (inquiriesRes.data as any[]) || []
  const transactions = (transactionsRes.data as any[]) || []
  const activeDeals = transactions.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length
  const completedDeals = transactions.filter((t) => t.status === 'completed').length

  // Things waiting for this user, shown at the top
  const offersWaiting = offersWaitingRes.count || 0
  const dealsNeedingLawyer = transactions.filter(
    (t) =>
      t.status !== 'completed' &&
      t.status !== 'cancelled' &&
      ((t.buyer_id === user.id && !t.lawyer_buyer_id) || (t.seller_id === user.id && !t.lawyer_seller_id))
  )
  const alerts: { key: string; title: string; text: string; href: string; action: string }[] = isLawyer
    ? lawyerActive
        .filter((t) => t.status === 'initiated' || t.status === 'lawyers_selected')
        .map((t) => ({
          key: `ldeal-${t.id}`,
          title: 'New deal for you',
          text: `You were chosen as conveyancer on "${t.property?.title || 'a property'}". Get in touch with your client to start.`,
          href: `/lawyer-deals/${t.id}`,
          action: 'Open deal',
        }))
    : [
    ...dealsNeedingLawyer.map((t) => ({
      key: `deal-${t.id}`,
      title: 'Choose your conveyancer',
      text: `The offer on "${t.property?.title || 'your property'}" was accepted. Choose a conveyancer to start the transfer.`,
      href: `/transactions/${t.id}/select-lawyers`,
      action: 'Choose conveyancer',
    })),
    ...(offersWaiting > 0
      ? [
          {
            key: 'offers',
            title: offersWaiting === 1 ? '1 offer waiting for your answer' : `${offersWaiting} offers waiting for your answer`,
            text: 'Accept, counter or decline so the other side knows where they stand.',
            href: '/offers',
            action: 'View offers',
          },
        ]
      : []),
  ]

  // Buyers and sellers: their home is the listings, with anything waiting for them on top
  if (!isLawyer) {
    const [browse, { data: favorites }] = await Promise.all([
      getBrowseListings(supabase, params),
      supabase.from('property_favorites').select('property_id').eq('user_id', user.id),
    ])
    const favoriteIds = new Set(((favorites as { property_id: string }[] | null) || []).map((f) => f.property_id))
    return (
      <ListingsHome
        firstName={firstName}
        alerts={alerts}
        params={params}
        browse={browse}
        favoriteIds={favoriteIds}
        isSeller={isSeller}
      />
    )
  }

  const stats: { label: string; value: number; note: string; icon: LucideIcon }[] = isLawyer ? [
    { label: 'Active deals', value: lawyerActive.length, note: 'You are handling', icon: FileText },
    { label: 'Completed deals', value: lawyerDeals.filter((t) => t.status === 'completed').length, note: 'Transferred', icon: TrendingUp },
    { label: 'Clients', value: lawyerClients, note: 'Buyers and sellers', icon: Users },
  ] : [
    ...(isSeller
      ? [{ label: 'Your listings', value: propertiesRes.count || 0, note: 'All your listings', icon: Building }]
      : [{ label: 'Saved properties', value: favoritesRes.count || 0, note: 'Properties you liked', icon: Heart }]),
    {
      label: isSeller ? 'Enquiries' : 'Enquiries sent',
      value: inquiries.length,
      note: isSeller ? 'From interested buyers' : 'To sellers',
      icon: MessageSquare,
    },
    { label: 'Active deals', value: activeDeals, note: 'In progress', icon: FileText },
    { label: 'Completed deals', value: completedDeals, note: 'Transferred', icon: TrendingUp },
  ]

  const actions: { href: string; label: string; icon: LucideIcon }[] = isLawyer ? [
    { href: '/lawyer-deals', label: 'Your deals', icon: FileText },
    { href: '/clients', label: 'Your clients', icon: Users },
    { href: '/practice', label: 'Your practice', icon: Building },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
  ] : [
    ...(isSeller
      ? [
          { href: '/properties/new', label: 'List a property', icon: PlusCircle },
          { href: '/properties', label: 'Manage your listings', icon: Building },
        ]
      : []),
    ...(isLawyer
      ? [
          { href: '/practice', label: 'Manage your practice', icon: Users },
          { href: '/clients', label: 'View clients', icon: FileText },
        ]
      : []),
    { href: '/dashboard', label: 'Browse properties', icon: Search },
    ...(!isSeller && !isLawyer ? [{ href: '/saved', label: 'Saved properties', icon: Heart }] : []),
    { href: '/transactions', label: 'Your deals', icon: FileText },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
  ]

  // Real activity: enquiries and deals, newest first
  const place = (p: any) => (p?.title ? p.title : 'a property')
  const activity: Activity[] = (isLawyer ? lawyerDeals.map((t) => ({
      key: `l-${t.id}`,
      when: t.created_at,
      icon: FileText,
      title: `Deal on ${place(t.property)}`,
      detail: `For the ${[t.lawyer_buyer_id === lawyerId && 'buyer', t.lawyer_seller_id === lawyerId && 'seller'].filter(Boolean).join(' and ')} · ${label(t.status || 'started')}`,
      href: `/lawyer-deals/${t.id}`,
    })) : [
    ...inquiries.map((i) => ({
      key: `i-${i.id}`,
      when: i.created_at,
      icon: MessageSquare,
      title: i.seller_id === user.id ? `New enquiry about ${place(i.property)}` : `You asked about ${place(i.property)}`,
      detail: label(i.status || 'sent'),
      href: '/messages',
    })),
    ...transactions.map((t) => ({
      key: `t-${t.id}`,
      when: t.created_at,
      icon: FileText,
      title: `Deal on ${place(t.property)}`,
      detail: label(t.status || 'started'),
      href: `/transactions/${t.id}`,
    })),
  ])
    .sort((a, b) => b.when.localeCompare(a.when))
    .slice(0, 6)

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Welcome */}
      <header>
        <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.015em] text-navy md:text-[30px]">
          {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        </h1>
        <p className="mt-1 text-[15px] text-graphite">{isLawyer ? 'Here is what is happening with your deals.' : 'Here is what is happening with your property activity.'}</p>
      </header>

      {/* Waiting for you */}
      {alerts.length > 0 && (
        <section aria-label="Waiting for you" className="space-y-3">
          {alerts.map((a) => (
            <div
              key={a.key}
              className="flex flex-col gap-3 rounded-[14px] border border-hairline bg-[#faf9f6] p-4 sm:flex-row sm:items-center sm:justify-between md:p-5"
            >
              <div className="min-w-0">
                <p className="text-[16px] font-semibold text-navy">{a.title}</p>
                <p className="mt-0.5 text-[14px] text-graphite">{a.text}</p>
              </div>
              <Link
                href={a.href}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
              >
                {a.action}
              </Link>
            </div>
          ))}
        </section>
      )}

      {/* Numbers */}
      <StatStrip label="Your numbers" stats={stats} />

      {/* Quick links */}
      <section aria-labelledby="quick-links">
        <h2 id="quick-links" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">
          Quick links
        </h2>
        {/* Phones: one list with dividers. Wider screens: a grid of link boxes */}
        <ul className="divide-y divide-hairline overflow-hidden rounded-[12px] border border-hairline bg-white sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent lg:grid-cols-3">
          {actions.map(({ href, label: text }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-[48px] items-center gap-3 bg-white px-4 py-2.5 text-[15px] font-medium text-charcoal transition-colors hover:bg-[#fafafa] sm:rounded-[10px] sm:border sm:border-hairline"
              >
                <span className="flex-1">{text}</span>
                <ChevronRight className="h-4 w-4 text-graphite" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent activity */}
      <section aria-labelledby="recent-activity">
        <h2 id="recent-activity" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">
          Recent activity
        </h2>
        {activity.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {activity.map(({ key, when, title, detail, href }) => (
              <li key={key}>
                <Link href={href} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[#fafafa]">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-charcoal">{title}</span>
                    <span className="block text-[13px] text-graphite">{detail}</span>
                  </span>
                  <span className="shrink-0 text-[13px] text-graphite">{dateText(when)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
            <p className="text-[16px] font-semibold text-charcoal">No activity yet</p>
            <p className="mt-1 text-[14px] text-graphite">
              {isSeller
                ? 'Enquiries from buyers and your deals will show up here.'
                : 'Your enquiries to sellers and your deals will show up here.'}
            </p>
            <Link
              href={isSeller ? '/properties/new' : '/dashboard'}
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              {isSeller ? 'List a property' : 'Browse properties'}
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}

type Alert = { key: string; title: string; text: string; href: string; action: string }

function AlertList({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) return null
  return (
    <section aria-label="Waiting for you" className="space-y-3">
      {alerts.map((a) => (
        <div
          key={a.key}
          className="flex flex-col gap-3 rounded-[14px] border border-hairline bg-[#faf9f6] p-4 sm:flex-row sm:items-center sm:justify-between md:p-5"
        >
          <div className="min-w-0">
            <p className="text-[16px] font-semibold text-navy">{a.title}</p>
            <p className="mt-0.5 text-[14px] text-graphite">{a.text}</p>
          </div>
          <Link
            href={a.href}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
          >
            {a.action}
          </Link>
        </div>
      ))}
    </section>
  )
}

function ListingsHome({
  firstName,
  alerts,
  params,
  browse,
  favoriteIds,
  isSeller,
}: {
  firstName?: string
  alerts: Alert[]
  params: BrowseParams
  browse: Awaited<ReturnType<typeof getBrowseListings>>
  favoriteIds: Set<string>
  isSeller: boolean
}) {
  const { listings, countries, isSample, activeType, countryName, heading, hasFilters } = browse
  return (
    <div className="space-y-6 md:space-y-8">
      {!hasFilters && (
        <header>
          <h1 className="text-[24px] font-extrabold leading-tight tracking-[-0.015em] text-navy md:text-[28px]">
            {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
          </h1>
        </header>
      )}

      <AlertList alerts={alerts} />

      <div>
        {/* Below xl the filters open from the search pill, as on phones */}
        <div className="xl:hidden">
          <MobileSearch countries={countries} currentFilters={{ ...params }} />
        </div>
        <div className="-mx-4 mt-2 md:-mx-8">
          <CategoryTabs active={activeType} basePath="/dashboard" keep={{ ...params }} />
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.01em] text-charcoal md:text-[24px]">{heading}</h2>
            <p className="mt-1 text-[14px] text-graphite">
              {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
              {params.q ? <> matching &ldquo;{params.q}&rdquo;</> : null}
            </p>
          </div>
          <SortSelect currentSort={params.sort} />
        </div>

        <div className="mt-6 flex gap-8">
          <aside className="hidden w-60 shrink-0 xl:block">
            <div className="sticky top-0 rounded-[16px] border border-hairline bg-white p-5">
              <PropertyFilters countries={countries} currentFilters={params} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {listings.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-4 lg:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} favorited={favoriteIds.has(listing.id)} />
                ))}
              </div>
            ) : (
              <section className="rounded-[16px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
                <h3 className="text-[18px] font-bold text-charcoal">Nothing matches your search yet</h3>
                <p className="mt-1 text-[14px] text-graphite">
                  New listings come in every week. Try fewer filters{isSeller ? ', or list another property' : ''}.
                  {countryName && ` You're seeing ${countryName} only.`}
                </p>
                {hasFilters && (
                  <Link
                    href="/dashboard"
                    className="mt-4 inline-flex h-10 items-center rounded-[10px] border border-hairline px-5 text-[14px] font-semibold text-charcoal hover:bg-[#f7f7f7]"
                  >
                    Clear all filters
                  </Link>
                )}
              </section>
            )}

            {isSample && (
              <p className="mt-8 rounded-[10px] border border-hairline bg-[#faf9f6] px-4 py-2.5 text-[13px] text-graphite">
                Sample listings, shown only on your computer while there are no real listings.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

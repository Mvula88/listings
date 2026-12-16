import { createClient } from '@/lib/supabase/server'
import { PropertyFilters } from '@/components/properties/property-filters'
import { SortSelect } from '@/components/properties/sort-select'
import { propertyTypes } from '@/lib/property-types'
import { withSampleFallback } from '@/lib/data/sample-properties'
import { toHomeListing } from '@/lib/data/home-listings'
import { ScrollToTop } from '@/components/ui/scroll-to-top'
import { HomeHeader } from '@/components/home/home-header'
import { MobileSearch } from '@/components/home/mobile-search'
import { CategoryTabs } from '@/components/home/category-tabs'
import { ListingCard } from '@/components/home/listing-card'
import { HomeFooter } from '@/components/home/home-footer'
import { BottomNav } from '@/components/home/bottom-nav'
import Link from 'next/link'
import { getChosenCountry, countryIdFor } from '@/lib/country/server'
import { SITE_COUNTRIES } from '@/lib/country/preference'

interface SearchParams {
  q?: string
  city?: string
  minPrice?: string
  maxPrice?: string
  bedrooms?: string
  type?: string
  country?: string
  sort?: string
}

export default async function BrowsePropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const { data: { user } } = await supabase.auth.getUser()

  let name: string | null = null
  let userFavorites: string[] = []
  if (user) {
    const [{ data: profileData }, { data: favorites }] = await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
      supabase.from('property_favorites').select('property_id').eq('user_id', user.id),
    ])
    name = (profileData as { full_name?: string } | null)?.full_name ?? user.email ?? null
    userFavorites = ((favorites as { property_id: string }[] | null) || []).map((f) => f.property_id)
  }

  // Build query - show active properties
  let query = supabase
    .from('properties')
    .select(`
      *,
      property_images (
        id,
        url,
        alt_text,
        order_index
      ),
      seller:profiles!seller_id (
        id,
        full_name,
        avatar_url
      ),
      country:countries (
        id,
        code,
        name,
        currency,
        currency_symbol
      )
    `)
    .eq('status', 'active')

  // Apply sorting - Priority: Premium > Featured > Regular
  // Within each tier, apply user's sort preference
  const sortBy = params.sort || 'newest'

  // 1. Premium listings first (featured=true AND premium=true)
  query = query.order('premium', { ascending: false, nullsFirst: false })

  // 2. Then featured listings (featured=true)
  query = query.order('featured', { ascending: false, nullsFirst: false })

  // 3. Then apply the user's chosen sort as tertiary sort
  switch (sortBy) {
    case 'price-asc':
      query = query.order('price', { ascending: true })
      break
    case 'price-desc':
      query = query.order('price', { ascending: false })
      break
    case 'popular':
      query = query.order('views', { ascending: false })
      break
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false })
      break
  }

  // Apply filters
  // Free text: "3 bedroom" becomes a bedrooms filter; the rest matches the
  // title, description, town, province or address (so towns and suburbs work)
  let text = params.q || ''
  let bedroomsFromText: number | null = null
  const bedMatch = text.match(/(\d+)\s*-?\s*(bed|beds|bedroom|bedrooms|br)\b/i)
  if (bedMatch) {
    bedroomsFromText = parseInt(bedMatch[1])
    text = text.replace(bedMatch[0], ' ')
  }
  // Characters that would break the PostgREST filter syntax
  text = text.replace(/[,()*%]/g, ' ').replace(/\s+/g, ' ').trim()
  if (text) {
    const like = `%${text}%`
    query = query.or(
      ['title', 'description', 'city', 'province', 'address_line1', 'address_line2']
        .map((column) => `${column}.ilike.${like}`)
        .join(',')
    )
  }
  if (bedroomsFromText && !params.bedrooms) {
    query = query.gte('bedrooms', bedroomsFromText)
  }

  if (params.city) {
    query = query.ilike('city', `%${params.city}%`)
  }

  if (params.minPrice) {
    query = query.gte('price', parseInt(params.minPrice))
  }

  if (params.maxPrice) {
    query = query.lte('price', parseInt(params.maxPrice))
  }

  if (params.bedrooms) {
    query = query.gte('bedrooms', parseInt(params.bedrooms))
  }

  if (params.type) {
    query = query.eq('property_type', params.type)
  }

  // A country picked in the filters wins; otherwise the visitor's chosen country (header switch)
  const { data: countries } = await supabase
    .from('countries')
    .select('*')
    .eq('is_active', true)
    .order('name')
  const chosenCountry = params.country ? null : await getChosenCountry()
  const chosenId = countryIdFor(chosenCountry, countries as any)
  const countryFilter = params.country || chosenId
  if (countryFilter) {
    query = query.eq('country_id', countryFilter)
  }

  const { data: realProperties } = await query

  // Local preview only: sample listings when the database has none
  const sample = withSampleFallback<any>(realProperties || [])
  const properties = sample.isSample && params.type
    ? sample.listings.filter((p: any) => p.property_type === params.type)
    : sample.listings


  const activeType = propertyTypes.some((t) => t.value === params.type) ? params.type : undefined
  const typeLabel = propertyTypes.find((t) => t.value === activeType)?.label
  const place = params.city?.trim()
  const countryName = chosenId && chosenCountry ? SITE_COUNTRIES[chosenCountry] : null
  const heading = `${typeLabel ?? 'Property'} for sale${place ? ` in ${place}` : countryName ? ` in ${countryName}` : ''}`
  const listings = (properties || []).map(toHomeListing)
  const favoriteIds = new Set(userFavorites)
  const signedIn = Boolean(user)
  const sellHref = signedIn ? '/properties/new' : '/sell'
  const hasFilters = Object.entries(params).some(([k, v]) => v && k !== 'sort')

  return (
    <div className="min-h-screen bg-white pb-[calc(68px+env(safe-area-inset-bottom))] text-charcoal md:pb-0">
      <HomeHeader
        signedIn={signedIn}
        name={name}
        sellHref={sellHref}
        activeType={activeType}
        searchWhere={params.q || params.city}
        searchMaxPrice={params.maxPrice}
      />

      {/* Phones: search pill under the slim header, as on the homepage */}
      <div className="px-4 pt-3 pb-1 md:hidden">
        <MobileSearch countries={countries || []} currentFilters={{ ...params }} />
      </div>

      <CategoryTabs active={activeType} basePath="/browse" keep={{ ...params }} />

      <main className="mx-auto max-w-[1360px] px-4 pt-5 pb-12 md:px-6 md:pt-8 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-charcoal md:text-[30px]">{heading}</h1>
            <p className="mt-1 text-[14px] text-graphite">
              {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
              {params.q ? <> matching &ldquo;{params.q}&rdquo;</> : null}
              {' · '}listed by the owners, no commission
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SortSelect currentSort={params.sort} />
          </div>
        </div>

        <div className="mt-6 flex gap-8 md:mt-8">
          {/* Filters sidebar, tablet and desktop */}
          <aside className="hidden w-64 shrink-0 md:block">
            <div className="sticky top-24 rounded-[16px] border border-hairline bg-white p-5">
              <PropertyFilters countries={countries || []} currentFilters={params} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {listings.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-4 lg:grid-cols-3 xl:grid-cols-4">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} favorited={favoriteIds.has(listing.id)} />
                ))}
              </div>
            ) : (
              <section className="rounded-[16px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
                <h2 className="text-[18px] font-bold text-charcoal">Nothing matches your search yet</h2>
                <p className="mt-1 text-[14px] text-graphite">
                  New listings come in every week. Try fewer filters, or list your own property free.
                  {countryName && ` You're seeing ${countryName} only: change the country at the top of the page to see more.`}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {hasFilters && (
                    <Link
                      href="/browse"
                      className="inline-flex h-10 items-center rounded-[10px] border border-hairline px-5 text-[14px] font-semibold text-charcoal hover:bg-[#f7f7f7]"
                    >
                      Clear all filters
                    </Link>
                  )}
                  <Link
                    href={sellHref}
                    className="inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
                  >
                    List it free
                  </Link>
                </div>
              </section>
            )}

            {sample.isSample && (
              <p className="mt-8 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">
                Sample listings, shown only on your computer while there are no real listings. Visitors never see these.
              </p>
            )}
          </div>
        </div>
      </main>

      <HomeFooter />
      <BottomNav signedIn={signedIn} sellHref={sellHref} />
      <ScrollToTop />
    </div>
  )
}

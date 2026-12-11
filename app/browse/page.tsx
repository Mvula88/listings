import { createClient } from '@/lib/supabase/server'
import { PropertyCard } from '@/components/properties/property-card'
import { PropertyFilters } from '@/components/properties/property-filters'
import { FilterDrawer } from '@/components/properties/filter-drawer'
import { SortSelect } from '@/components/properties/sort-select'
import { Search, MapPin } from 'lucide-react'
import { propertyTypes } from '@/lib/property-types'
import { withSampleFallback } from '@/lib/data/sample-properties'
import { ScrollToTop } from '@/components/ui/scroll-to-top'
import { AuthHeader } from '@/components/layout/auth-header'
import { PageFooter } from '@/components/layout/page-footer'
import { isFreeLaunch } from '@/lib/settings'
import Link from 'next/link'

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
  const freeLaunch = await isFreeLaunch()

  // Get current user to check favorites
  const { data: { user } } = await supabase.auth.getUser()

  // Get user profile if logged in
  let profile = null
  let userFavorites: string[] = []
  if (user) {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*, email, phone')
      .eq('id', user.id)
      .single()
    profile = profileData

    const { data: favorites } = await supabase
      .from('property_favorites')
      .select('property_id')
      .eq('user_id', user.id) as { data: { property_id: string }[] | null }
    userFavorites = favorites?.map(f => f.property_id) || []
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

  if (params.country) {
    query = query.eq('country_id', params.country)
  }

  const { data: realProperties } = await query

  // Local preview only: sample listings when the database has none
  const sample = withSampleFallback<any>(realProperties || [])
  const properties = sample.isSample && params.type
    ? sample.listings.filter((p: any) => p.property_type === params.type)
    : sample.listings

  // Get countries for filter
  const { data: countries } = await supabase
    .from('countries')
    .select('*')
    .eq('is_active', true)
    .order('name')

  const typeLabel = propertyTypes.find((t) => t.value === params.type)?.label
  const heading = typeLabel ? `${typeLabel} for sale` : 'Property for sale'

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <AuthHeader user={user} profile={profile} />

      {/* Heading and search, laid out like NamBuyer's car list */}
      <section className="border-b border-stone-200 bg-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 sm:pt-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-ink">{heading}</h1>
          <p className="mt-1 text-stone-600">
            Listed directly by owners across Namibia and South Africa. No agent commission.
          </p>

          <form className="mt-6 rounded-xl border border-stone-200 bg-white p-3 sm:p-4 flex flex-col md:flex-row gap-3">
            {params.type && <input type="hidden" name="type" value={params.type} />}
            <label className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500 pointer-events-none" />
              <input
                name="q"
                placeholder="Search by keyword, e.g. 3 bedroom, plot, farm"
                defaultValue={params.q}
                aria-label="Keyword"
                className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-3 text-[15px] text-ink placeholder-stone-500 focus:border-brand-600 focus:outline-none"
              />
            </label>
            <label className="relative md:w-56">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500 pointer-events-none" />
              <input
                name="city"
                placeholder="Town or city"
                defaultValue={params.city}
                aria-label="Town or city"
                className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-3 text-[15px] text-ink placeholder-stone-500 focus:border-brand-600 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 hover:bg-brand-700 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors"
            >
              Search
            </button>
          </form>

          {/* Property types */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/browse"
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                !params.type ? 'border-brand-600 bg-brand-600 text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-brand-600'
              }`}
            >
              All
            </Link>
            {propertyTypes.map((t) => (
              <Link
                key={t.value}
                href={`/browse?type=${t.value}`}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  params.type === t.value
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-stone-300 bg-white text-stone-700 hover:border-brand-600'
                }`}
              >
                {t.label}
              </Link>
            ))}
          </div>

          {/* Phones: the full filter list opens in a drawer */}
          <div className="mt-4 md:hidden">
            <FilterDrawer countries={countries || []} currentFilters={params} />
          </div>
        </div>
      </section>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <div className="flex gap-8">
          {/* Filters sidebar, desktop only */}
          <aside className="hidden md:block w-72 shrink-0">
            <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-5">
              <PropertyFilters countries={countries || []} currentFilters={params} />
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            {sample.isSample && (
              <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
                Sample listings: shown only on your computer while there are no real listings. Visitors never see these.
              </p>
            )}
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-sm text-stone-600">
                {properties?.length || 0} {properties?.length === 1 ? 'property' : 'properties'}
              </p>
              <SortSelect currentSort={params.sort} />
            </div>

            {properties && properties.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((property: any) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    initialFavorited={userFavorites.includes(property.id)}
                    freeLaunch={freeLaunch}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-stone-300 py-16 text-center">
                <p className="text-stone-600">No properties match your search yet.</p>
                <Link href="/browse" className="mt-2 inline-block font-semibold text-brand-700 hover:text-brand-800">
                  Clear all filters
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>

      <PageFooter />

      {/* Scroll to Top Button */}
      <ScrollToTop />
    </div>
  )
}

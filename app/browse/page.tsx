import { createClient } from '@/lib/supabase/server'
import { PropertyFilters } from '@/components/properties/property-filters'
import { SortSelect } from '@/components/properties/sort-select'
import { ScrollToTop } from '@/components/ui/scroll-to-top'
import { HomeHeader } from '@/components/home/home-header'
import { MobileSearch } from '@/components/home/mobile-search'
import { CategoryTabs } from '@/components/home/category-tabs'
import { ListingCard } from '@/components/home/listing-card'
import { HomeFooter } from '@/components/home/home-footer'
import { BottomNav } from '@/components/home/bottom-nav'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getBrowseListings, type BrowseParams } from '@/lib/data/browse-listings'

type SearchParams = BrowseParams

export default async function BrowsePropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const { data: { user } } = await supabase.auth.getUser()

  // Signed-in people browse inside their dashboard, with the same filters
  if (user) {
    const qs = new URLSearchParams(
      Object.entries(params).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '')
    ).toString()
    redirect(qs ? `/dashboard?${qs}` : '/dashboard')
  }

  const { listings, countries, isSample, activeType, countryName, heading, hasFilters } =
    await getBrowseListings(supabase, params)
  // Only signed-out visitors reach this point
  const name: string | null = null
  const favoriteIds = new Set<string>()
  const signedIn = false
  const sellHref = '/sell'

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

            {isSample && (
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

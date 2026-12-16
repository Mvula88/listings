import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getHomeSections } from "@/lib/data/home-listings"
import { getChosenCountry, countryIdFor } from "@/lib/country/server"
import { SITE_COUNTRIES } from "@/lib/country/preference"
import { propertyTypes } from "@/lib/property-types"
import { HomeHeader } from "@/components/home/home-header"
import { MobileSearch } from "@/components/home/mobile-search"
import { CategoryTabs } from "@/components/home/category-tabs"
import { MessageCard } from "@/components/home/message-card"
import { ListingSection } from "@/components/home/listing-section"
import { BottomNav } from "@/components/home/bottom-nav"
import { HomeFooter } from "@/components/home/home-footer"

// Listings-first homepage: compact message, then rows of real listings.
// Phones get a search pill and a bottom nav; tablet and desktop get the search in the header.

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const params = await searchParams
  // Only accept known property types from the URL (the category tabs set this)
  const activeType = propertyTypes.some((t) => t.value === params.type) ? params.type : undefined

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Countries first: the visitor's chosen country (header switch) filters the rows
  const [countriesResult, chosenCountry] = await Promise.all([
    supabase.from("countries").select("*").eq("is_active", true).order("name"),
    getChosenCountry(),
  ])
  const chosenId = countryIdFor(chosenCountry, countriesResult.data as any)
  const [sections, profileResult, favoritesResult] = await Promise.all([
    getHomeSections(activeType, chosenId && chosenCountry ? { id: chosenId, name: SITE_COUNTRIES[chosenCountry] } : null),
    user ? supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle() : null,
    user ? supabase.from("property_favorites").select("property_id").eq("user_id", user.id) : null,
  ])

  const signedIn = Boolean(user)
  const name = (profileResult?.data as { full_name?: string } | null)?.full_name ?? user?.email ?? null
  const favoriteIds = new Set<string>(
    ((favoritesResult?.data as { property_id: string }[] | null) || []).map((f) => f.property_id)
  )
  const sellHref = signedIn ? "/properties/new" : "/sell"
  const activeLabel = propertyTypes.find((t) => t.value === activeType)?.label.toLowerCase()

  return (
    <div className="min-h-screen bg-white pb-[calc(68px+env(safe-area-inset-bottom))] text-charcoal md:pb-0">
      <HomeHeader signedIn={signedIn} name={name} sellHref={sellHref} activeType={activeType} />

      {/* Phones: search pill under the slim header */}
      <div className="px-4 pt-3 pb-1 md:hidden">
        <MobileSearch countries={countriesResult.data || []} currentFilters={activeType ? { type: activeType } : {}} />
      </div>

      <CategoryTabs active={activeType} />

      <main className="mx-auto max-w-[1360px] px-4 pt-4 md:px-6 md:pt-6 lg:px-10">
        {/* The welcome message is for visitors; signed-in people go straight to the listings */}
        {!signedIn && <MessageCard sellHref={sellHref} />}

        {sections.length > 0 ? (
          sections.map((section) => (
            <ListingSection key={section.key} section={section} favoriteIds={favoriteIds} />
          ))
        ) : (
          <section className="mt-6 md:mt-9 rounded-[16px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
            <h2 className="text-[18px] font-bold text-charcoal">
              {`${activeLabel ? `No ${activeLabel} listed` : "No listings"}${chosenId && chosenCountry ? ` in ${SITE_COUNTRIES[chosenCountry]}` : ""} yet`}
            </h2>
            <p className="mt-1 text-[14px] text-graphite">Be the first to list free. It only takes a few minutes.</p>
            <Link
              href={sellHref}
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              List it free
            </Link>
          </section>
        )}
        {/* Below the listings, so the samples still fill the first screen like real ones would */}
        {sections[0]?.sample && (
          <p className="mt-8 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">
            Sample listings, shown only on your computer while there are no real listings. Visitors never see these.
          </p>
        )}
      </main>

      <HomeFooter />
      <BottomNav signedIn={signedIn} sellHref={sellHref} />
    </div>
  )
}

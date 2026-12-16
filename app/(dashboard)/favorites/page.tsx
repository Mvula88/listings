import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ListingCard } from '@/components/home/listing-card'
import type { HomeListing } from '@/lib/data/home-listings'

export const metadata = {
  title: 'Saved Properties | Propzuri',
  description: 'View your saved and favorite properties',
}

export default async function FavoritesPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's favorites with property details
  const { data: favorites } = await supabase
    .from('property_favorites')
    .select(`
      id,
      created_at,
      property:properties(
        *,
        property_images(url, alt_text, order_index),
        seller:profiles!seller_id(full_name, avatar_url),
        country:countries(name, currency, currency_symbol, code)
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const properties = favorites?.map((f: any) => f.property).filter(Boolean) || []

  // Same card as the homepage
  const listings: HomeListing[] = properties.map((p: any) => {
    const photo = [...(p.property_images || [])].sort(
      (a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)
    )[0]
    return {
      id: p.id,
      title: p.title,
      propertyType: p.property_type,
      price: p.price,
      currency: p.currency || p.country?.currency || 'ZAR',
      city: (p.city || '').trim(),
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      squareMeters: p.square_meters,
      photoUrl: photo?.url ?? null,
    }
  })

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Saved properties</h1>
          <p className="mt-1 text-[15px] text-graphite">
            {listings.length} {listings.length === 1 ? 'property' : 'properties'} saved
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4]"
        >
          Browse more
        </Link>
      </header>

      {listings.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} favorited />
          ))}
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
          <p className="text-[17px] font-semibold text-charcoal">No saved properties yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">
            Browse properties and tap the heart to save the ones you like.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Browse properties
          </Link>
        </div>
      )}
    </div>
  )
}

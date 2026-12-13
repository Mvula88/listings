import { createClient } from '@/lib/supabase/server'
import { sampleHomeListings } from '@/lib/data/sample-properties'

/** What a homepage listing card needs. */
export interface HomeListing {
  id: string
  title: string
  propertyType: string
  price: number
  currency: string
  city: string
  bedrooms: number | null
  bathrooms: number | null
  squareMeters: number | null
  /** First photo by order, or null when the listing has none */
  photoUrl: string | null
}

/** Turns a properties row (with property_images and country) into a card. */
export function toHomeListing(p: any): HomeListing {
  const photos = [...(p.property_images || [])].sort(
    (a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )
  return {
    id: p.id,
    title: p.title,
    propertyType: p.property_type,
    price: p.price,
    currency: p.currency || p.country?.currency || 'NAD',
    city: (p.city || '').trim(),
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    squareMeters: p.square_meters,
    photoUrl: photos[0]?.url ?? null,
  }
}

export interface HomeSection {
  key: string
  title: string
  /** Where "show all" goes */
  href: string
  listings: HomeListing[]
  /** True when these are sample listings (local development only) */
  sample?: boolean
}

// Enough for a few rows; each row shows at most this many cards
const FETCH_LIMIT = 80
const PER_ROW = 12
// A town gets its own row once it has this many listings
const MIN_PER_TOWN = 3
const MAX_TOWN_ROWS = 3

const pluralType: Record<string, string> = {
  house: 'houses',
  apartment: 'flats',
  townhouse: 'townhouses',
  land: 'plots',
  farm: 'farms',
  commercial: 'commercial properties',
}

/**
 * Live, approved listings for the homepage, newest first, grouped into a
 * "Newest" row and one row per town with the most listings.
 * Pass a property type to show only that type (the category tabs).
 */
export async function getHomeSections(
  type?: string,
  country?: { id: string; name: string } | null
): Promise<HomeSection[]> {
  const supabase = await createClient()

  let query = supabase
    .from('properties')
    .select(
      `id, title, property_type, price, currency, city, bedrooms, bathrooms, square_meters,
       property_images ( url, order_index ),
       country:countries ( currency )`
    )
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(FETCH_LIMIT)

  if (type) query = query.eq('property_type', type)
  if (country) query = query.eq('country_id', country.id)

  const isDev = process.env.NODE_ENV === 'development'
  const { data, error } = await query
  if (error) {
    console.error('Error fetching homepage listings:', error)
    // On the live site show nothing; on your computer fall through to the samples
    if (!isDev) return []
  }

  const listings: HomeListing[] = (data || []).map(toHomeListing)

  // Local development only: sample listings while the database has none,
  // so the layout can be checked. Never used on the live site.
  let sample = false
  if (listings.length === 0 && isDev) {
    listings.push(...sampleHomeListings.filter((l) => !type || l.propertyType === type))
    sample = listings.length > 0
  }

  if (listings.length === 0) return []

  const typeWord = type ? pluralType[type] ?? 'listings' : 'listings'
  const typeQuery = type ? `type=${encodeURIComponent(type)}` : ''

  const sections: HomeSection[] = [
    {
      key: 'newest',
      title: `Newest ${typeWord}${country ? ` in ${country.name}` : ''}`,
      href: `/browse?${typeQuery ? `${typeQuery}&` : ''}sort=newest`,
      listings: listings.slice(0, PER_ROW),
      sample,
    },
  ]

  // Towns with the most listings, spelled as the first listing spelled them
  const byTown = new Map<string, HomeListing[]>()
  for (const l of listings) {
    if (!l.city) continue
    const key = l.city.toLowerCase()
    byTown.set(key, [...(byTown.get(key) || []), l])
  }
  const topTowns = [...byTown.values()]
    .filter((group) => group.length >= MIN_PER_TOWN)
    .sort((a, b) => b.length - a.length)
    .slice(0, MAX_TOWN_ROWS)

  for (const group of topTowns) {
    const town = group[0].city
    sections.push({
      key: `town-${town.toLowerCase()}`,
      title: `New in ${town}`,
      href: `/browse?city=${encodeURIComponent(town)}${typeQuery ? `&${typeQuery}` : ''}`,
      listings: group.slice(0, PER_ROW),
      sample,
    })
  }

  return sections
}

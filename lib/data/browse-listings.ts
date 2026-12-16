import type { SupabaseClient } from '@supabase/supabase-js'
import { propertyTypes } from '@/lib/property-types'
import { withSampleFallback } from '@/lib/data/sample-properties'
import { toHomeListing } from '@/lib/data/home-listings'
import { getChosenCountry, countryIdFor } from '@/lib/country/server'
import { SITE_COUNTRIES } from '@/lib/country/preference'

export interface BrowseParams {
  q?: string
  city?: string
  minPrice?: string
  maxPrice?: string
  bedrooms?: string
  type?: string
  country?: string
  sort?: string
}

// The active listings for the Browse page and the signed-in home (Dashboard):
// search, filters, the visitor's country and the sort order, premium and featured first.
export async function getBrowseListings(supabase: SupabaseClient<any, any, any>, params: BrowseParams) {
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

  query = query.order('premium', { ascending: false, nullsFirst: false })
  query = query.order('featured', { ascending: false, nullsFirst: false })

  switch (params.sort || 'newest') {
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
  if (bedroomsFromText && !params.bedrooms) query = query.gte('bedrooms', bedroomsFromText)
  if (params.city) query = query.ilike('city', `%${params.city}%`)
  if (params.minPrice) query = query.gte('price', parseInt(params.minPrice))
  if (params.maxPrice) query = query.lte('price', parseInt(params.maxPrice))
  if (params.bedrooms) query = query.gte('bedrooms', parseInt(params.bedrooms))
  if (params.type) query = query.eq('property_type', params.type)

  // A country picked in the filters wins; otherwise the visitor's chosen country (header switch)
  const { data: countries } = await supabase
    .from('countries')
    .select('*')
    .eq('is_active', true)
    .order('name')
  const chosenCountry = params.country ? null : await getChosenCountry()
  const chosenId = countryIdFor(chosenCountry, countries as any)
  const countryFilter = params.country || chosenId
  if (countryFilter) query = query.eq('country_id', countryFilter)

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
  const hasFilters = Object.entries(params).some(([k, v]) => v && k !== 'sort')

  return {
    listings: (properties || []).map(toHomeListing),
    countries: (countries as any[]) || [],
    isSample: sample.isSample,
    activeType,
    countryName,
    heading,
    hasFilters,
  }
}

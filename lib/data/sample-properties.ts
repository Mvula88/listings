/**
 * Sample listings for previewing the design on your own computer.
 *
 * Shown only when the site runs locally in development (npm run dev) AND the
 * database returned no real listings. They never appear on the live site.
 * Photos are the Unsplash images already used by supabase/seed-sample-listings-v2.sql.
 */

const photo = (id: string) => `https://images.unsplash.com/${id}?w=800&h=600&fit=crop`

const NA = { code: 'NA', name: 'Namibia', currency: 'NAD', currency_symbol: 'N$' }
const ZA = { code: 'ZA', name: 'South Africa', currency: 'ZAR', currency_symbol: 'R' }

const raw = [
  {
    title: 'Modern family home in Klein Windhoek',
    property_type: 'house', price: 2850000, bedrooms: 4, bathrooms: 3, square_meters: 280,
    city: 'Windhoek', province: 'Khomas', country: NA, featured: true,
    photos: ['photo-1568605114967-8130f3a36994', 'photo-1556909114-f6e7ad7d3136', 'photo-1556909114-f6e7ad7d3136'],
  },
  {
    title: 'Beach house near the Jetty',
    property_type: 'house', price: 3200000, bedrooms: 3, bathrooms: 2, square_meters: 190,
    city: 'Swakopmund', province: 'Erongo', country: NA, featured: false,
    photos: ['photo-1613490493576-7fde63acd811', 'photo-1540518614846-7eded433c457'],
  },
  {
    title: 'Two-bedroom apartment in Windhoek Central',
    property_type: 'apartment', price: 1450000, bedrooms: 2, bathrooms: 2, square_meters: 95,
    city: 'Windhoek', province: 'Khomas', country: NA, featured: false,
    photos: ['photo-1502672260266-1c1ef2d93688'],
  },
  {
    title: 'Smallholding with main house near Okahandja',
    property_type: 'farm', price: 8500000, bedrooms: 5, bathrooms: 3, square_meters: 420,
    city: 'Okahandja', province: 'Otjozondjupa', country: NA, featured: false,
    // The seed's "farm" photo is a living room, so use an outside shot of a house
    photos: ['photo-1580587771525-78b9dba3b914'],
  },
  {
    title: 'Three-bedroom townhouse in a secure complex',
    property_type: 'townhouse', price: 1650000, bedrooms: 3, bathrooms: 2, square_meters: 140,
    city: 'Walvis Bay', province: 'Erongo', country: NA, featured: false,
    photos: ['photo-1560448204-e02f11c3d0e2', 'photo-1556909114-f6e7ad7d3136'],
  },
  {
    title: 'Apartment with ocean views',
    property_type: 'apartment', price: 4500000, bedrooms: 3, bathrooms: 2, square_meters: 180,
    city: 'Cape Town', province: 'Western Cape', country: ZA, featured: false,
    photos: ['photo-1522708323590-d24dbb6b0267', 'photo-1540518614846-7eded433c457'],
  },
  {
    title: 'Contemporary home with pool',
    property_type: 'house', price: 6800000, bedrooms: 5, bathrooms: 4, square_meters: 450,
    city: 'Sandton', province: 'Gauteng', country: ZA, featured: false,
    photos: ['photo-1613490493576-7fde63acd811', 'photo-1556909114-f6e7ad7d3136'],
  },
  {
    title: 'Seaside cottage close to the cliffs',
    property_type: 'house', price: 2950000, bedrooms: 3, bathrooms: 2, square_meters: 150,
    city: 'Hermanus', province: 'Western Cape', country: ZA, featured: false,
    photos: ['photo-1568605114967-8130f3a36994'],
  },
]

export const sampleProperties = raw.map(({ photos, ...p }, i) => ({
  ...p,
  id: `sample-${i + 1}`,
  currency: p.country.currency,
  status: 'active',
  views: 0,
  property_images: photos.map((id, order_index) => ({ url: photo(id), alt_text: p.title, order_index })),
}))

/** Use the samples only in local development, and only when there are no real listings. */
export function withSampleFallback<T>(listings: T[]): { listings: T[]; isSample: boolean } {
  if (listings.length === 0 && process.env.NODE_ENV === 'development') {
    return { listings: sampleProperties as unknown as T[], isSample: true }
  }
  return { listings, isSample: false }
}

/**
 * Sample cards for the homepage rows (local development only, see getHomeSections).
 * Spread over a few towns so the "New in [town]" rows show up too.
 * Plots, the farm and the shop have no photo (the old sample data has none that
 * fit), which also shows the empty-photo state.
 */
const square = (id: string) => `https://images.unsplash.com/${id}?w=600&h=600&fit=crop`

type SampleCard = {
  id: string
  title: string
  propertyType: string
  price: number
  currency: string
  city: string
  bedrooms: number | null
  bathrooms: number | null
  squareMeters: number | null
  photoUrl: string | null
}

const card = (
  n: number, propertyType: string, city: string, price: number,
  bedrooms: number | null, bathrooms: number | null, squareMeters: number | null, photoId: string | null
): SampleCard => ({
  id: `sample-home-${n}`,
  title: `Sample ${propertyType} in ${city}`,
  propertyType, price, currency: 'NAD', city, bedrooms, bathrooms, squareMeters,
  photoUrl: photoId ? square(photoId) : null,
})

export const sampleHomeListings: SampleCard[] = [
  card(1, 'house', 'Windhoek', 2450000, 4, 3, 320, 'photo-1568605114967-8130f3a36994'),
  card(2, 'apartment', 'Ongwediva', 690000, 2, 1, 78, 'photo-1502672260266-1c1ef2d93688'),
  card(3, 'house', 'Swakopmund', 3200000, 3, 2, 190, 'photo-1613490493576-7fde63acd811'),
  card(4, 'land', 'Ongwediva', 380000, null, null, 1000, null),
  card(5, 'townhouse', 'Windhoek', 1690000, 3, 2, 140, 'photo-1560448204-e02f11c3d0e2'),
  card(6, 'house', 'Ongwediva', 1250000, 3, 2, 210, 'photo-1580587771525-78b9dba3b914'),
  card(7, 'apartment', 'Windhoek', 980000, 2, 2, 95, 'photo-1522708323590-d24dbb6b0267'),
  card(8, 'commercial', 'Oshakati', 2100000, null, null, 240, null),
  card(9, 'apartment', 'Swakopmund', 1150000, 2, 2, 88, 'photo-1540518614846-7eded433c457'),
  card(10, 'house', 'Windhoek', 3200000, 4, 3, 360, 'photo-1613490493576-7fde63acd811'),
  card(11, 'townhouse', 'Ongwediva', 940000, 2, 2, 120, 'photo-1556909114-f6e7ad7d3136'),
  card(12, 'land', 'Windhoek', 520000, null, null, 800, null),
  card(13, 'farm', 'Okahandja', 8500000, 5, 3, 4200000, null),
  card(14, 'house', 'Swakopmund', 2750000, 4, 2, 260, 'photo-1568605114967-8130f3a36994'),
  card(15, 'apartment', 'Windhoek', 760000, 1, 1, 52, 'photo-1502672260266-1c1ef2d93688'),
  card(16, 'house', 'Ondangwa', 1080000, 3, 1, 180, 'photo-1580587771525-78b9dba3b914'),
]

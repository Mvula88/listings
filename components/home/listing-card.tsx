import Link from 'next/link'
import { CardPhoto } from '@/components/home/card-photo'
import { FavoriteButton } from '@/components/properties/favorite-button'
import { formatPrice } from '@/lib/utils/format'
import { propertyTypeSingular } from '@/lib/property-types'
import type { HomeListing } from '@/lib/data/home-listings'

const n = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 })

/** "3 bed · 2 bath" for buildings, "1,000 m² erf" for plots, size for farms and commercial. */
function detailsText(l: HomeListing) {
  const m2 = l.squareMeters
  if (l.propertyType === 'land') return m2 ? `${n(m2)} m² erf` : null
  // Farms are usually measured in hectares
  if (l.propertyType === 'farm') return m2 ? (m2 >= 10000 ? `${n(m2 / 10000)} ha` : `${n(m2)} m²`) : null
  if (l.propertyType === 'commercial') return m2 ? `${n(m2)} m²` : null
  const parts = [l.bedrooms ? `${l.bedrooms} bed` : null, l.bathrooms ? `${l.bathrooms} bath` : null].filter(Boolean)
  if (parts.length) return parts.join(' · ')
  return m2 ? `${n(m2)} m²` : null
}

/**
 * Listing card for the homepage rows: square photo, then "[Type] in [Town]",
 * price and details (phones show the price first, desktop the details first).
 */
export function ListingCard({ listing, favorited = false }: { listing: HomeListing; favorited?: boolean }) {
  const type = propertyTypeSingular[listing.propertyType] ?? 'Property'
  const heading = listing.city ? `${type} in ${listing.city}` : type
  const details = detailsText(listing)

  return (
    <article className="relative">
      <Link
        href={`/properties/${listing.id}`}
        className="block rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <div className="relative aspect-square overflow-hidden rounded-[16px] md:rounded-[12px] bg-photo-empty">
          <CardPhoto src={listing.photoUrl} alt={listing.title} />
          <span className="absolute left-2 top-2.5 rounded-full bg-white px-2 py-1 text-[11px] font-medium leading-tight text-charcoal shadow-sm md:left-2.5 md:px-2.5 md:text-[12px]">
            No commission
          </span>
        </div>

        <div className="flex flex-col pt-2">
          <h3 className="truncate text-[14px] md:text-[15px] font-semibold text-charcoal" title={listing.title}>
            {heading}
          </h3>
          {details && <p className="order-3 md:order-none truncate text-[13px] text-graphite">{details}</p>}
          <p className="order-2 md:order-none text-[14px] md:text-[15px] font-bold text-charcoal tabular-nums">
            {formatPrice(listing.price, listing.currency)}
          </p>
        </div>
      </Link>

      {/* Outside the link, so tapping the heart doesn't open the listing */}
      <div className="absolute right-0.5 top-0.5">
        <FavoriteButton propertyId={listing.id} initialFavorited={favorited} variant="overlay" label={heading} />
      </div>
    </article>
  )
}

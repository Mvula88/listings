import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ListingCard } from '@/components/home/listing-card'
import type { HomeSection } from '@/lib/data/home-listings'

/**
 * One row of listings: scrolls sideways on phones (about 2.2 cards visible),
 * a single grid row from tablet up. Layout lives in .listing-row (globals.css).
 */
export function ListingSection({ section, favoriteIds }: { section: HomeSection; favoriteIds: Set<string> }) {
  const headingId = `section-${section.key}`

  return (
    <section aria-labelledby={headingId} className="pt-6 md:pt-9">
      <div className="mb-3 md:mb-4 flex items-center justify-between gap-4">
        <h2 id={headingId} className="text-[20px] md:text-[22px] font-bold tracking-[-0.01em] text-charcoal">
          {section.title}
        </h2>
        {/* Phones: round arrow button */}
        <Link
          href={section.href}
          aria-label={`See all: ${section.title}`}
          className="md:hidden -mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F2F2] text-charcoal">
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden />
          </span>
        </Link>
        {/* Tablet and desktop: text link */}
        <Link
          href={section.href}
          className="hidden md:inline-flex items-center gap-2 text-[14px] font-semibold text-charcoal"
        >
          <span className="underline underline-offset-4">Show all</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden />
        </Link>
      </div>

      <div className="listing-row">
        {section.listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} favorited={favoriteIds.has(listing.id)} />
        ))}
      </div>
    </section>
  )
}

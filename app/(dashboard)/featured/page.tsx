import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Building, Star, Eye, MapPin, Clock, Zap } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils/format'
import { FeaturePropertyButton } from '@/components/properties/feature-property-button'
import { isFreeLaunch } from '@/lib/settings'
import { cn } from '@/lib/utils/cn'

const primaryButton =
  'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-700'
const secondaryButton =
  'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4]'

export default async function FeaturedListingsPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const freeLaunch = await isFreeLaunch()

  // Get user's properties with featured status
  const { data: properties } = await supabase
    .from('properties')
    .select(`
      *,
      property_images (
        id,
        url,
        alt_text,
        order_index
      ),
      country:countries (
        currency,
        currency_symbol
      )
    `)
    .eq('seller_id', user.id)
    .eq('status', 'active')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })

  const now = new Date()
  const featuredProperties = properties?.filter((p: any) =>
    p.featured && p.featured_until && new Date(p.featured_until) > now
  ) || []
  const premiumProperties = featuredProperties.filter((p: any) => p.premium)
  const regularFeaturedProperties = featuredProperties.filter((p: any) => !p.premium)
  const nonFeaturedProperties = properties?.filter((p: any) =>
    !p.featured || !p.featured_until || new Date(p.featured_until) <= now
  ) || []

  // Calculate days remaining helper
  const getDaysRemaining = (featuredUntil: string) => {
    const end = new Date(featuredUntil)
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const stats = [
    { label: 'Premium', value: premiumProperties.length, note: 'Top placement' },
    { label: 'Featured', value: regularFeaturedProperties.length, note: 'Shown first in search' },
    { label: 'Not featured', value: nonFeaturedProperties.length, note: 'Standard listing' },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Featured listings</h1>
        <p className="mt-1 text-[15px] text-graphite">Your featured and premium listings.</p>
      </header>

      {/* Numbers */}
      <section aria-label="Featured listings in numbers" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[14px] border border-hairline bg-white p-4">
            <p className="text-[14px] font-medium text-charcoal">{s.label}</p>
            <p className="mt-2 text-[26px] font-bold leading-none text-charcoal tabular-nums">{s.value}</p>
            <p className="mt-1.5 text-[13px] text-graphite">{s.note}</p>
          </div>
        ))}
      </section>

      {/* About boosts */}
      <section className="flex flex-col gap-4 rounded-[14px] bg-mint p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
            <Star className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-semibold text-navy">More visibility for your listing</h2>
            <p className="mt-0.5 text-[14px] text-[#4a4a4a]">
              {freeLaunch
                ? 'Paid boosts are switched off during our free launch. Every listing gets the same visibility, at no cost.'
                : 'Featured listings are shown first in search results and carry a Featured badge.'}
            </p>
          </div>
        </div>
        {!freeLaunch && (
          <Link href="/properties" className={cn(primaryButton, 'shrink-0')}>
            <Star className="h-4 w-4" aria-hidden />
            Feature a property
          </Link>
        )}
      </section>

      {premiumProperties.length > 0 && (
        <ListGroup title="Premium listings" text="Your listings with top placement.">
          {premiumProperties.map((property: any) => (
            <PropertyListItem
              key={property.id}
              freeLaunch={freeLaunch}
              property={property}
              isPremium={true}
              daysRemaining={getDaysRemaining(property.featured_until)}
            />
          ))}
        </ListGroup>
      )}

      {regularFeaturedProperties.length > 0 && (
        <ListGroup title="Featured listings" text="Your listings shown first in search results.">
          {regularFeaturedProperties.map((property: any) => (
            <PropertyListItem
              key={property.id}
              freeLaunch={freeLaunch}
              property={property}
              isPremium={false}
              daysRemaining={getDaysRemaining(property.featured_until)}
            />
          ))}
        </ListGroup>
      )}

      {nonFeaturedProperties.length > 0 && (
        <ListGroup
          title={freeLaunch ? 'Your active listings' : 'Ready to feature'}
          text={freeLaunch ? 'All your listings buyers can see now.' : 'These listings can be featured for more visibility.'}
        >
          {nonFeaturedProperties.map((property: any) => (
            <PropertyListItem
              key={property.id}
              freeLaunch={freeLaunch}
              property={property}
              isPremium={false}
              daysRemaining={0}
            />
          ))}
        </ListGroup>
      )}

      {/* Empty state */}
      {properties?.length === 0 && (
        <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
          <p className="text-[17px] font-semibold text-charcoal">No active listings yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">
            Once a listing is approved and live, it shows up here.
          </p>
          <Link href="/properties/new" className={cn(primaryButton, 'mt-5')}>
            List a property
          </Link>
        </div>
      )}
    </div>
  )
}

function ListGroup({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">{title}</h2>
      <p className="mt-0.5 text-[14px] text-graphite">{text}</p>
      <ul className="mt-3 divide-y divide-hairline rounded-[14px] border border-hairline bg-white">{children}</ul>
    </section>
  )
}

function PropertyListItem({
  property,
  isPremium,
  daysRemaining,
  freeLaunch
}: {
  property: any
  isPremium: boolean
  daysRemaining: number
  freeLaunch: boolean
}) {
  const isFeatured = daysRemaining > 0
  const photo = [...(property.property_images || [])].sort(
    (a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )[0]

  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[12px] bg-photo-empty sm:aspect-square sm:w-36">
        {photo ? (
          <Image src={photo.url} alt={property.title} fill sizes="(min-width: 640px) 144px, 100vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-graphite">
            <Building className="h-8 w-8" strokeWidth={1.5} aria-hidden />
          </div>
        )}
        {isFeatured && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            {isPremium ? <Zap className="h-3 w-3" aria-hidden /> : <Star className="h-3 w-3" aria-hidden />}
            {isPremium ? 'Premium' : 'Featured'}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="truncate text-[16px] font-semibold text-charcoal">{property.title}</h3>
        <p className="flex items-center gap-1.5 text-[13px] text-graphite">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{[property.city, property.province].filter(Boolean).join(', ')}</span>
        </p>
        <p className="text-[17px] font-bold text-charcoal tabular-nums">
          {formatPrice(property.price, property.country?.currency || 'ZAR')}
        </p>
        <div className="flex flex-wrap gap-2 pt-0.5 text-[12px]">
          <span className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-0.5 text-graphite">
            <Eye className="h-3 w-3" aria-hidden />
            {property.views || 0} views
          </span>
          <span className="rounded-full border border-hairline px-2 py-0.5 capitalize text-graphite">{property.property_type}</span>
          {isFeatured && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                daysRemaining <= 3 ? 'bg-red-50 text-red-700' : daysRemaining <= 7 ? 'bg-amber-50 text-amber-800' : 'bg-mint text-brand-700'
              )}
            >
              <Clock className="h-3 w-3" aria-hidden />
              {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} left
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 sm:w-40 sm:shrink-0 sm:flex-col">
        <FeaturePropertyButton
          propertyId={property.id}
          currentlyFeatured={isFeatured}
          featuredUntil={property.featured_until}
          freeLaunch={freeLaunch}
        />
        <Link href={`/properties/${property.id}`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
          <Eye className="h-4 w-4" aria-hidden />
          View
        </Link>
      </div>
    </li>
  )
}

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Building, Plus, Eye, Edit, MapPin, Star, AlertTriangle, Clock, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils/format'
import { FeaturePropertyButton } from '@/components/properties/feature-property-button'
import { isFreeLaunch } from '@/lib/settings'
import { DeletePropertyButton } from '@/components/properties/delete-property-button'
import { cn } from '@/lib/utils/cn'

const primaryButton =
  'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-700'
const secondaryButton =
  'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4]'

const badgeStyles = {
  active: 'bg-brand-600 text-white',
  pending: 'bg-amber-100 text-amber-900',
  draft: 'bg-white text-charcoal',
  rejected: 'bg-red-600 text-white',
} as const

/** One listing as a row: photo, details, and the actions on the right (stacked under it on phones). */
function ListingRow({
  property,
  status,
  statusLabel,
  children,
  note,
}: {
  property: any
  status: keyof typeof badgeStyles
  statusLabel: string
  children: React.ReactNode
  note?: React.ReactNode
}) {
  const photo = [...(property.property_images || [])].sort(
    (a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )[0]
  const isFeatured = property.featured && property.featured_until && new Date(property.featured_until) > new Date()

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
        <span className={cn('absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm', badgeStyles[status])}>
          {statusLabel}
        </span>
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
          <span className="rounded-full border border-hairline px-2 py-0.5 capitalize text-graphite">{property.property_type}</span>
          {status === 'active' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-0.5 text-graphite">
              <Eye className="h-3 w-3" aria-hidden />
              {property.views || 0} views
            </span>
          )}
          {status === 'active' && isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 font-medium text-brand-700">
              <Star className="h-3 w-3" aria-hidden />
              {property.premium ? 'Premium' : 'Featured'} until {new Date(property.featured_until).toLocaleDateString()}
            </span>
          )}
        </div>
        {note}
      </div>

      <div className="flex flex-wrap gap-2 sm:w-40 sm:shrink-0 sm:flex-col">{children}</div>
    </li>
  )
}

/** The proof-of-ownership status of a listing (the join can come back as an object or a list). */
function ownershipOf(property: any): string {
  const c = Array.isArray(property.ownership_check) ? property.ownership_check[0] : property.ownership_check
  return c?.status ?? 'incomplete'
}

function needsOwnershipAction(property: any) {
  return ['incomplete', 'needs_more', 'rejected'].includes(ownershipOf(property))
}

/** What a listing waiting for review still needs. */
function OwnershipNote({ property }: { property: any }) {
  const status = ownershipOf(property)
  const c = Array.isArray(property.ownership_check) ? property.ownership_check[0] : property.ownership_check
  if (status === 'submitted' || status === 'verified') {
    return (
      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-graphite">
        <Clock className="h-3.5 w-3.5" aria-hidden />
        {status === 'verified' ? 'Ownership confirmed. ' : 'We are checking your documents. '}
        It goes live as soon as it is approved.
      </p>
    )
  }
  return (
    <div className="mt-2 flex gap-2 rounded-[10px] border border-hairline bg-[#faf9f6] p-3 text-[13px] text-charcoal">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
      <p>
        {status === 'incomplete'
          ? "Proof of ownership is missing, so this listing can't go live yet."
          : c?.reviewer_notes || 'Please upload your documents again.'}
      </p>
    </div>
  )
}

/** A titled group of listings. */
function ListingGroup({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[20px] font-bold text-charcoal md:text-[22px]">{title}</h2>
      <p className="mt-0.5 text-[14px] text-graphite">{text}</p>
      <ul className="mt-3 divide-y divide-hairline rounded-[14px] border border-hairline bg-white">{children}</ul>
    </section>
  )
}

export default async function ManagePropertiesPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const freeLaunch = await isFreeLaunch()

  // Get user's properties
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
      ),
      ownership_check:ownership_checks (
        status,
        reviewer_notes
      )
    `)
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  const activeProperties = properties?.filter((p: any) => p.status === 'active' && p.moderation_status !== 'rejected') || []
  const pendingReviewProperties = properties?.filter((p: any) => p.status === 'pending_review') || []
  const draftProperties = properties?.filter((p: any) => p.status === 'draft') || []
  const soldProperties = properties?.filter((p: any) => p.status === 'sold') || []
  const rejectedProperties = properties?.filter((p: any) => p.moderation_status === 'rejected') || []
  const featuredProperties = activeProperties.filter((p: any) => p.featured && new Date(p.featured_until) > new Date())

  const stats = [
    { label: 'Active', value: activeProperties.length, note: 'Visible to buyers', show: true },
    { label: 'Pending review', value: pendingReviewProperties.length, note: 'Being checked', show: pendingReviewProperties.length > 0 },
    // Paid boosts are off during the free launch, so only show this when there is something to count
    { label: 'Featured', value: featuredProperties.length, note: 'Extra visibility', show: !freeLaunch || featuredProperties.length > 0 },
    { label: 'Drafts', value: draftProperties.length, note: 'Not yet published', show: true },
    { label: 'Sold', value: soldProperties.length, note: 'Marked as sold', show: true },
    { label: 'Needs attention', value: rejectedProperties.length, note: 'Not approved', show: rejectedProperties.length > 0 },
  ].filter((s) => s.show)

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">My listings</h1>
          <p className="mt-1 text-[15px] text-graphite">Manage the properties you have listed.</p>
        </div>
        <Link href="/properties/new" className={primaryButton}>
          <Plus className="h-4 w-4" aria-hidden />
          List a property
        </Link>
      </header>

      {/* Numbers */}
      <section aria-label="Your listings in numbers" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[14px] border border-hairline bg-white p-4">
            <p className="text-[14px] font-medium text-charcoal">{s.label}</p>
            <p className="mt-2 text-[26px] font-bold leading-none text-charcoal tabular-nums">{s.value}</p>
            <p className="mt-1.5 text-[13px] text-graphite">{s.note}</p>
          </div>
        ))}
      </section>

      {/* Not approved: shown first as they need action */}
      {rejectedProperties.length > 0 && (
        <ListingGroup
          title="Needs attention"
          text="These listings were not approved. Read the reason, make the changes and submit again."
        >
          {rejectedProperties.map((property: any) => (
            <ListingRow
              key={property.id}
              property={property}
              status="rejected"
              statusLabel="Not approved"
              note={
                property.moderation_notes && (
                  <div className="mt-2 flex gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-[13px] text-red-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <p>
                      <span className="font-semibold">Reason: </span>
                      {property.moderation_notes}
                    </p>
                  </div>
                )
              }
            >
              <Link href={`/properties/${property.id}/edit`} className={cn(primaryButton, 'flex-1 sm:flex-none')}>
                <Edit className="h-4 w-4" aria-hidden />
                Fix and resubmit
              </Link>
              <Link href={`/properties/${property.id}`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
                <Eye className="h-4 w-4" aria-hidden />
                View
              </Link>
              <DeletePropertyButton propertyId={property.id} propertyTitle={property.title} />
            </ListingRow>
          ))}
        </ListingGroup>
      )}

      {pendingReviewProperties.length > 0 && (
        <ListingGroup title="Pending review" text="Our team checks every listing before buyers can see it.">
          {pendingReviewProperties.map((property: any) => (
            <ListingRow
              key={property.id}
              property={property}
              status="pending"
              statusLabel="Pending review"
              note={<OwnershipNote property={property} />}
            >
              {needsOwnershipAction(property) && (
                <Link href={`/properties/${property.id}/ownership`} className={cn(primaryButton, 'flex-1 sm:flex-none')}>
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                  {ownershipOf(property) === 'incomplete' ? 'Add proof' : 'Upload again'}
                </Link>
              )}
              <Link href={`/properties/${property.id}`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
                <Eye className="h-4 w-4" aria-hidden />
                Preview
              </Link>
              <Link href={`/properties/${property.id}/edit`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
                <Edit className="h-4 w-4" aria-hidden />
                Edit
              </Link>
            </ListingRow>
          ))}
        </ListingGroup>
      )}

      {activeProperties.length > 0 && (
        <ListingGroup title="Active listings" text="Your properties buyers can see now.">
          {activeProperties.map((property: any) => (
            <ListingRow key={property.id} property={property} status="active" statusLabel="Active">
              <FeaturePropertyButton
                propertyId={property.id}
                currentlyFeatured={property.featured && property.featured_until && new Date(property.featured_until) > new Date()}
                featuredUntil={property.featured_until}
                freeLaunch={freeLaunch}
              />
              <Link href={`/properties/${property.id}`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
                <Eye className="h-4 w-4" aria-hidden />
                View
              </Link>
              <Link href={`/properties/${property.id}/edit`} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
                <Edit className="h-4 w-4" aria-hidden />
                Edit
              </Link>
              <DeletePropertyButton propertyId={property.id} propertyTitle={property.title} />
            </ListingRow>
          ))}
        </ListingGroup>
      )}

      {draftProperties.length > 0 && (
        <ListingGroup title="Drafts" text="Listings you have not published yet.">
          {draftProperties.map((property: any) => (
            <ListingRow key={property.id} property={property} status="draft" statusLabel="Draft">
              <Link href={`/properties/${property.id}/edit`} className={cn(primaryButton, 'flex-1 sm:flex-none')}>
                <Edit className="h-4 w-4" aria-hidden />
                Continue editing
              </Link>
              <DeletePropertyButton propertyId={property.id} propertyTitle={property.title} />
            </ListingRow>
          ))}
        </ListingGroup>
      )}

      {/* Empty state */}
      {properties?.length === 0 && (
        <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
          <p className="text-[17px] font-semibold text-charcoal">No listings yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">
            List your first property. It is free and takes a few minutes.
          </p>
          <Link href="/properties/new" className={cn(primaryButton, 'mt-5')}>
            <Plus className="h-4 w-4" aria-hidden />
            List a property
          </Link>
        </div>
      )}
    </div>
  )
}

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BadgeCheck, CalendarDays, Handshake, MapPin, ShieldCheck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getActiveModerator } from '@/lib/moderation/access'
import { ListingGallery } from '@/components/listing/listing-gallery'
import { ShareButton } from '@/components/listing/share-button'
import { PropertyInquiry } from '@/components/properties/property-inquiry'
import { SellerInfo } from '@/components/properties/seller-info'
import { ListingSafety } from '@/components/safety/listing-safety'
import { PropertyViewTracker } from '@/components/properties/property-view-tracker'
import { FavoriteButton } from '@/components/properties/favorite-button'
import { RequestViewingForm } from '@/components/properties/request-viewing-form'
import { MakeOfferForm } from '@/components/properties/make-offer-form'
import { HomeHeader } from '@/components/home/home-header'
import { HomeFooter } from '@/components/home/home-footer'
import { DashboardShell, getShellData } from '@/components/dashboard/dashboard-shell'
import { ListingCard } from '@/components/home/listing-card'
import { toHomeListing } from '@/lib/data/home-listings'
import { propertyTypeSingular } from '@/lib/property-types'
import { formatPrice } from '@/lib/utils/format'
import { getPlatformFee } from '@/lib/utils/savings-calculator'
import { isFreeLaunch } from '@/lib/settings'
import { checkIfFavorited } from '@/lib/actions/favorites'
import { hasActiveViewing } from '@/lib/actions/viewings'
import { hasActiveOffer } from '@/lib/actions/offers'
import type { Metadata } from 'next'

// Generate metadata for SEO
export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const supabase = await createClient()
  const { id } = await params

  const { data: property } = await supabase
    .from('properties')
    .select('*, property_images(url), country:countries(name, currency)')
    .eq('id', id)
    .single<{
      title: string
      description?: string | null
      property_type: string
      city: string
      province: string
      property_images?: Array<{ url: string }>
      country?: { name: string; currency: string }
      [key: string]: any
    }>()

  if (!property) {
    return {
      title: 'Property Not Found',
    }
  }

  const mainImage = property.property_images?.[0]?.url

  return {
    title: `${property.title} | Propzuri`,
    description: property.description?.slice(0, 160) || `${property.property_type} for sale in ${property.city}`,
    keywords: `${property.property_type}, ${property.city}, ${property.province}, ${property.country?.name}, property for sale, no commission`,
    openGraph: {
      title: property.title,
      description: property.description?.slice(0, 160),
      images: mainImage ? [mainImage] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: property.title,
      description: property.description?.slice(0, 160),
      images: mainImage ? [mainImage] : [],
    },
  }
}

const num = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 })

/** "3 bedrooms · 2 bathrooms · 180 m²", or the erf / farm size for land. */
function factsLine(p: any): string[] {
  const m2 = Number(p.square_meters) || null
  if (p.property_type === 'land') return m2 ? [`${num(m2)} m² erf`] : []
  if (p.property_type === 'farm') return m2 ? [m2 >= 10000 ? `${num(m2 / 10000)} hectares` : `${num(m2)} m²`] : []
  const parts: string[] = []
  if (p.bedrooms) parts.push(`${p.bedrooms} ${p.bedrooms === 1 ? 'bedroom' : 'bedrooms'}`)
  if (p.bathrooms) parts.push(`${num(Number(p.bathrooms))} ${Number(p.bathrooms) === 1 ? 'bathroom' : 'bathrooms'}`)
  if (m2) parts.push(`${num(m2)} m²`)
  return parts
}

export default async function PropertyDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params

  const listingSelect = `
      *,
      property_images ( id, url, alt_text, order_index ),
      seller:profiles!seller_id ( id, full_name, avatar_url, created_at ),
      country:countries ( id, code, name, currency, currency_symbol )
    `
  const { data: { user } } = await supabase.auth.getUser()

  // Everyone sees live listings
  let { data: property } = await supabase
    .from('properties')
    .select(listingSelect)
    .eq('id', id)
    .eq('status', 'active')
    .maybeSingle<{ id: string; seller_id: string; [key: string]: any }>()

  // A listing that isn't live yet (waiting for review, rejected, or a draft) is shown only to
  // its seller, as a preview, and to Propzuri staff reviewing it
  let isStaff = false
  if (!property && user) {
    const { data: hidden } = await createServiceClient()
      .from('properties')
      .select(listingSelect)
      .eq('id', id)
      .maybeSingle<{ id: string; seller_id: string; [key: string]: any }>()
    if (hidden) {
      isStaff = Boolean(await getActiveModerator())
      if (hidden.seller_id === user.id || isStaff) property = hidden
    }
  }

  if (!property) {
    notFound()
  }

  const isOwner = user?.id === property.seller_id
  const isPreview = property.status !== 'active'

  const [profileRes, inquiryRes, favoriteRes, activeViewing, offerRes, similarRes, freeLaunch] = await Promise.all([
    user ? supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle() : Promise.resolve({ data: null }),
    user && !isOwner
      ? supabase.from('inquiries').select('*').eq('property_id', property.id).eq('buyer_id', user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    user ? checkIfFavorited(property.id) : Promise.resolve({ favorited: false }),
    user && !isOwner ? hasActiveViewing(property.id) : Promise.resolve(false),
    user && !isOwner ? hasActiveOffer(property.id) : Promise.resolve({ hasOffer: false, offer: undefined }),
    supabase
      .from('properties')
      .select(`id, title, property_type, price, currency, city, bedrooms, bathrooms, square_meters,
        property_images ( url, order_index ), country:countries ( currency )`)
      .eq('status', 'active')
      .ilike('city', property.city || '')
      .neq('id', property.id)
      .order('created_at', { ascending: false })
      .limit(4),
    isFreeLaunch(),
  ])

  const name =
    (profileRes.data as { full_name?: string } | null)?.full_name ?? user?.email ?? null
  const existingInquiry = inquiryRes.data as any
  const { favorited } = favoriteRes as { favorited: boolean }
  const { hasOffer: hasExistingOffer, offer: existingOffer } = offerRes as { hasOffer: boolean; offer: any }
  const similar = (similarRes.data || []).map(toHomeListing)

  const signedIn = Boolean(user)
  const sellHref = signedIn ? '/properties/new' : '/sell'
  const currency = property.currency || property.country?.currency || 'NAD'
  const currencySymbol = property.country?.currency_symbol || 'N$'
  const type = propertyTypeSingular[property.property_type] ?? 'Property'
  const town = (property.city || '').trim()
  const place = [town, property.province].filter(Boolean).join(', ')
  const heading = town ? `${type} in ${town}` : type
  const facts = factsLine(property)
  const verified = Boolean(property.is_verified)
  const pricePerM2 =
    property.square_meters && property.property_type !== 'farm'
      ? Math.round(property.price / property.square_meters)
      : null
  const listedOn = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(property.created_at)
  )
  const platformFee = freeLaunch ? 0 : getPlatformFee(property.price)

  // Structured data for search engines
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.propzuri.com'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${baseUrl}/properties/${property.id}`,
    image: property.property_images?.map((img: any) => img.url) || [],
    datePosted: property.created_at,
    offers: { '@type': 'Offer', price: property.price, priceCurrency: currency },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.city,
      addressRegion: property.province,
      addressCountry: property.country?.code || 'NA',
    },
  }

  const details: Array<[string, string]> = [
    ['Type', type],
    ...(property.bedrooms ? [['Bedrooms', String(property.bedrooms)] as [string, string]] : []),
    ...(property.bathrooms ? [['Bathrooms', num(Number(property.bathrooms))] as [string, string]] : []),
    ...(property.square_meters
      ? [[property.property_type === 'land' ? 'Erf size' : 'Size', `${num(Number(property.square_meters))} m²`] as [string, string]]
      : []),
    ...(pricePerM2 ? [['Price per m²', formatPrice(pricePerM2, currency)] as [string, string]] : []),
    ['Listed', listedOn],
  ]

  const buyerActions =
    user && !isOwner && !isPreview ? (
      <div className="mt-3 space-y-3">
        <RequestViewingForm propertyId={property.id} propertyTitle={property.title} hasActiveViewing={Boolean(activeViewing)} />
        <MakeOfferForm
          propertyId={property.id}
          propertyTitle={property.title}
          askingPrice={property.price}
          currencySymbol={currencySymbol}
          hasActiveOffer={hasExistingOffer}
          activeOffer={existingOffer}
        />
      </div>
    ) : null

  const page = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {!isPreview && <PropertyViewTracker propertyId={property.id} />}

      {isPreview && (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 md:px-6 lg:px-10">
            <p className="text-[14px] leading-relaxed text-charcoal">
              <span className="font-semibold">Preview: not live yet.</span>{' '}
              {property.status === 'rejected' || property.moderation_status === 'rejected'
                ? 'This listing was not approved.'
                : property.status === 'draft'
                  ? 'This listing is a draft.'
                  : 'This listing is waiting for review.'}{' '}
              Only {isOwner ? 'you' : 'the seller'} and the Propzuri team can see this page.
            </p>
            {isStaff ? (
              <Link href={`/moderator/listings/${property.id}`} className="text-[14px] font-semibold underline underline-offset-4">
                Review this listing
              </Link>
            ) : isOwner ? (
              <Link href="/properties" className="text-[14px] font-semibold underline underline-offset-4">
                Back to your listings
              </Link>
            ) : null}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1120px] md:px-6 md:pt-6 lg:px-10">
        {/* Desktop title row */}
        <div className="hidden items-end justify-between gap-6 pb-5 md:flex">
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">{property.title}</h1>
          <div className="flex shrink-0 items-center gap-1">
            <ShareButton title={property.title} />
            <FavoriteButton propertyId={property.id} initialFavorited={favorited} variant="text" label={heading} />
          </div>
        </div>

        <div className="relative">
          <ListingGallery photos={property.property_images || []} title={property.title} />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 md:hidden">
            <Link
              href={signedIn ? '/' : '/browse'}
              aria-label="Back to listings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-charcoal shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
            <div className="flex items-center gap-2">
              <ShareButton title={property.title} variant="overlay" />
              <FavoriteButton
                propertyId={property.id}
                initialFavorited={favorited}
                variant="icon"
                className="h-9 w-9 bg-white shadow-sm hover:bg-white"
              />
        </div>
              </div>
          
        </div>

        <div className="px-4 md:px-0 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-20">
          {/* Left: about the property */}
          <div className="min-w-0">
            <section className="border-b border-hairline py-6 md:py-8">
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] md:hidden">{property.title}</h1>
              <h2 className="mt-1 text-[17px] font-semibold md:mt-0 md:text-[22px]">{heading}</h2>
              {facts.length > 0 && <p className="mt-1 text-[15px] text-graphite md:text-[16px]">{facts.join(' · ')}</p>}
              <p className="mt-3 text-[24px] font-bold tracking-[-0.02em] tabular-nums lg:hidden">
                {formatPrice(property.price, currency)}
              </p>
            </section>

            <section className="border-b border-hairline py-6">
              <SellerInfo seller={property.seller} verified={verified} />
            </section>

            <section className="space-y-6 border-b border-hairline py-8">
              <Highlight icon={Handshake} title="Sold by the owner">
                You deal with the owner directly, so there&apos;s no commission in the price.
              </Highlight>
              {verified ? (
                <Highlight icon={BadgeCheck} title="Verified owner">
                  We checked the seller&apos;s ID and proof that they own this property, or may sell it.
                </Highlight>
              ) : (
                <Highlight icon={ShieldCheck} title="Checked before it went live">
                  Every listing is reviewed by the Propzuri team before it&apos;s published.
                </Highlight>
              )}
              <Highlight icon={CalendarDays} title="View it before you buy">
                Ask the seller for a viewing, then make an offer when you&apos;re ready.
              </Highlight>
            </section>

            <section className="border-b border-hairline py-8">
              <h2 className="text-[22px] font-semibold tracking-[-0.01em]">About this property</h2>
              <p className="mt-4 whitespace-pre-line text-[16px] leading-relaxed text-charcoal">
                {property.description?.trim() || 'The seller hasn’t added a description yet. Send them a message to ask.'}
              </p>
            </section>

            <section className="border-b border-hairline py-8">
              <h2 className="text-[22px] font-semibold tracking-[-0.01em]">Details</h2>
              <dl className="mt-5 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-hairline py-3 text-[15px]">
                    <dt className="text-graphite">{label}</dt>
                    <dd className="text-right font-medium tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="border-b border-hairline py-8">
              <h2 className="text-[22px] font-semibold tracking-[-0.01em]">Where it is</h2>
              <p className="mt-4 flex items-start gap-2 text-[16px]">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                <span>{[property.address_line2, place].filter(Boolean).join(', ') || 'Namibia'}</span>
              </p>
              <p className="mt-2 text-[14px] text-graphite">
                The seller shares the exact address when you arrange a viewing.
              </p>
            </section>

            <section id="safety" className="py-8">
              <h2 className="mb-5 text-[22px] font-semibold tracking-[-0.01em]">Buying safely</h2>
              {/* The verified-owner note is already in the highlights above */}
              <ListingSafety propertyId={property.id} ownerVerified={false} signedIn={signedIn} isOwner={isOwner} />
            </section>
          </div>

          {/* Right: price and contact, sticky on desktop */}
          <aside id="contact" className="scroll-mt-6 pb-8 lg:pt-8">
            <div className="lg:sticky lg:top-28">
              {isPreview && !isOwner ? (
                <div className="rounded-[14px] border border-hairline bg-white p-5 md:p-6 md:shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
                  <p className="text-[26px] font-bold tracking-[-0.02em] tabular-nums">{formatPrice(property.price, currency)}</p>
                  <p className="text-[14px] text-graphite">Asking price</p>
                  <Link
                    href={`/moderator/listings/${property.id}`}
                    className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 text-[16px] font-semibold text-white hover:bg-brand-700"
                  >
                    Review this listing
                  </Link>
                  <p className="mt-3 text-center text-[13px] text-graphite">
                    Check the documents, edit details or photos, then approve or reject.
                  </p>
                </div>
              ) : (
              <PropertyInquiry
                property={property as any}
                user={user}
                existingInquiry={existingInquiry}
                freeLaunch={freeLaunch}
                extraActions={buyerActions}
              />
              )}
              {!freeLaunch && (
                <p className="mt-3 text-center text-[13px] text-graphite">
                  Propzuri fee {formatPrice(platformFee, currency)}, only if the sale goes through.
                </p>
              )}
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="border-t border-hairline px-4 py-10 md:px-0">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-[22px] font-semibold tracking-[-0.01em]">More in {town}</h2>
              <Link
                href={`/browse?city=${encodeURIComponent(town)}`}
                className="text-[15px] font-semibold underline underline-offset-4"
              >
                Show all
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
              {similar.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Phones: price and a contact button stay at the bottom */}
      {!isOwner && !isPreview && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-white px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 md:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-[17px] font-bold tabular-nums">{formatPrice(property.price, currency)}</p>
              <p className="text-[13px] text-graphite">No commission</p>
            </div>
            <a
              href="#contact"
              className="flex min-h-[48px] shrink-0 items-center rounded-[10px] bg-brand-600 px-6 text-[16px] font-semibold text-white hover:bg-brand-700"
            >
              Contact seller
            </a>
          </div>
        </div>
      )}
    </>
  )

  // Signed in: the listing opens inside the dashboard frame, with the menu beside it
  if (user) {
    const shell = await getShellData(user)
    return (
      <DashboardShell user={user} profile={shell.profile} adminRole={shell.adminRole} bare>
        <div className="pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-10">{page}</div>
      </DashboardShell>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-[calc(76px+env(safe-area-inset-bottom))] text-charcoal md:pb-0">
      {/* Phones get the photos edge to edge instead of the header */}
      <div className="hidden md:block">
        <HomeHeader signedIn={signedIn} name={name} sellHref={sellHref} />
      </div>
      {page}
      <HomeFooter />
    </div>
  )
}

function Highlight({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex gap-5">
      <Icon className="mt-0.5 h-6 w-6 shrink-0 text-charcoal" aria-hidden />
      <div>
        <p className="text-[16px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[15px] leading-relaxed text-graphite">{children}</p>
      </div>
    </div>
  )
}

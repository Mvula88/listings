// Posts an approved listing to the Propzuri Facebook Page: the branded card first, then the
// listing's own photos, with a short plain-text description and a link back to the site.
//
// Server only and deliberately NOT a server action: callers (approveProperty, postPropertyToFacebook)
// check that the user is a moderator or admin before calling this.

import { createServiceClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/utils/format'
import { propertyTypeSingular } from '@/lib/property-types'
import { renderPropertyCard, type CardProperty } from './card'
import { facebookConfigured, facebookPostUrl, publishPagePost, type PostImage } from './graph'

/** Links in posts always point at the live site, never localhost or a preview deployment. */
const SITE_URL = 'https://www.propzuri.com'

export type FacebookPostResult =
  | { ok: true; url: string; warning?: string }
  | { ok: true; skipped: 'already_posted' | 'not_configured' }
  | { ok: false; error: string }

type PropertyForPost = CardProperty & {
  id: string
  status: string
  description: string | null
  property_images: { url: string; order_index: number | null }[] | null
}

/** The post text: plain lines and bullets, no emojis. */
export function propertyPostMessage(p: PropertyForPost): string {
  const kind = propertyTypeSingular[p.property_type] ?? 'Property'
  const place = [p.city, p.province].filter(Boolean).join(', ')
  const details: string[] = []
  if (p.bedrooms) details.push(`${p.bedrooms} bedroom${p.bedrooms === 1 ? '' : 's'}`)
  if (p.bathrooms) details.push(`${p.bathrooms} bathroom${p.bathrooms === 1 ? '' : 's'}`)
  if (p.square_meters) details.push(`${p.square_meters.toLocaleString('en-US')} m²`)

  return [
    p.title,
    `${kind} for sale by owner${place ? ` · ${place}` : ''}`,
    formatPrice(p.price, p.currency || 'NAD'),
    '',
    ...details.map((d) => `•  ${d}`),
    ...(details.length ? [''] : []),
    'No agent, no commission. See every photo and message the owner:',
    `${SITE_URL}/properties/${p.id}`,
    '',
    '#Propzuri #PropertyForSale #ForSaleByOwner #Namibia',
  ].join('\n')
}

/**
 * Post a live listing to the Page. With `automatic` (used when a listing is approved) it skips
 * listings that were already posted once, and quietly does nothing if Facebook isn't configured.
 */
export async function postPropertyToFacebookAs(
  propertyId: string,
  postedBy: string,
  automatic: boolean
): Promise<FacebookPostResult> {
  try {
    if (!facebookConfigured()) {
      if (automatic) return { ok: true, skipped: 'not_configured' }
      return { ok: false, error: "Facebook isn't set up on this server (FB_PAGE_ID / FB_PAGE_ACCESS_TOKEN)." }
    }

    const db = createServiceClient()
    const { data } = await (db.from('properties') as any)
      .select(
        'id, status, title, description, price, currency, property_type, bedrooms, bathrooms, square_meters, city, province, property_images(url, order_index)'
      )
      .eq('id', propertyId)
      .single()
    const property = data as PropertyForPost | null
    if (!property) return { ok: false, error: 'Listing not found.' }
    if (property.status !== 'active') return { ok: false, error: 'Only live (approved) listings can be posted.' }

    if (automatic) {
      const { count } = await (db.from('facebook_posts') as any)
        .select('id', { count: 'exact', head: true })
        .eq('property_id', propertyId)
      if (count) return { ok: true, skipped: 'already_posted' }
    }

    const photoUrls = [...(property.property_images ?? [])]
      .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      .map((img) => new URL(img.url, SITE_URL).toString())

    // First image: the branded Propzuri card. Then the listing's own photos.
    const images: PostImage[] = []
    try {
      images.push({ bytes: await renderPropertyCard(property, photoUrls[0]), type: 'image/png' })
    } catch (err) {
      console.error('Could not draw the Facebook card:', err)
    }
    images.push(...photoUrls.map((url) => ({ url })))

    const { postId, imageErrors } = await publishPagePost({
      message: propertyPostMessage(property),
      images,
      link: `${SITE_URL}/properties/${property.id}`,
    })

    const { error } = await (db.from('facebook_posts') as any).insert({
      property_id: propertyId,
      post_id: postId,
      automatic,
      posted_by: postedBy,
    })
    if (error) console.error('Posted to Facebook but could not save the record:', error.message)

    return {
      ok: true,
      url: facebookPostUrl(postId),
      warning: imageErrors.length ? `${imageErrors.length} picture(s) couldn't be added. ${imageErrors[0]}` : undefined,
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Something went wrong. Please try again.' }
  }
}

/** Short text for the moderator after an approval, describing what happened on Facebook. */
export function describeAutoPost(fb: FacebookPostResult): string | undefined {
  if (!fb.ok) return `Approved, but the Facebook post didn't go out: ${fb.error}`
  if ('skipped' in fb) return fb.skipped === 'already_posted' ? 'It was already on Facebook, so it wasn\'t posted again.' : undefined
  return `Posted to Facebook.${fb.warning ? ` Note: ${fb.warning}` : ''}`
}

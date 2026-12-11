// The branded first image of every Facebook listing post, in the same style as the Propzuri ads:
// white page, Inter, navy and green, and the roofline signature above the footer.
// Rendered on the server with next/og.

import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { formatPrice } from '@/lib/utils/format'
import { propertyTypeSingular } from '@/lib/property-types'

export const CARD_SIZE = { width: 1080, height: 1350 } // 4:5, the tallest Facebook shows in the feed

const C = {
  ink: '#14284b',
  text: '#4b5563',
  soft: '#8a9099',
  green: '#15803d',
  rule: '#e6e3dd',
  empty: '#e9ede8',
}

export type CardProperty = {
  title: string
  price: number
  currency: string | null
  property_type: string
  bedrooms: number | null
  bathrooms: number | null
  square_meters: number | null
  city: string
  province: string | null
}

type CardFonts = NonNullable<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']>
let assets: Promise<{ fonts: CardFonts; logo: string }> | null = null

function loadAssets() {
  assets ??= (async () => {
    const font = (f: string) => readFile(join(process.cwd(), 'assets/fonts', f))
    const [regular, medium, semibold, bold, logo] = await Promise.all([
      font('Inter-400.ttf'),
      font('Inter-500.ttf'),
      font('Inter-600.ttf'),
      font('Inter-700.ttf'),
      readFile(join(process.cwd(), 'public/propzuri-logo.png')),
    ])
    return {
      fonts: [
        { name: 'Inter', data: regular, weight: 400 as const, style: 'normal' as const },
        { name: 'Inter', data: medium, weight: 500 as const, style: 'normal' as const },
        { name: 'Inter', data: semibold, weight: 600 as const, style: 'normal' as const },
        { name: 'Inter', data: bold, weight: 700 as const, style: 'normal' as const },
      ],
      logo: `data:image/png;base64,${logo.toString('base64')}`,
    }
  })()
  return assets
}

function specs(p: CardProperty): string[] {
  const out: string[] = []
  if (p.bedrooms) out.push(`${p.bedrooms} bed`)
  if (p.bathrooms) out.push(`${p.bathrooms} bath`)
  if (p.square_meters) out.push(`${p.square_meters.toLocaleString('en-US')} m²`)
  return out
}

/** PNG bytes of the branded card for a listing. `photoUrl` is the cover photo (optional). */
export async function renderPropertyCard(p: CardProperty, photoUrl?: string): Promise<ArrayBuffer> {
  if (!photoUrl) return drawCard(p)
  try {
    return await drawCard(p, photoUrl)
  } catch (err) {
    // The photo couldn't be loaded: still post a card, without it.
    console.error('Facebook card: drawing without the photo.', err)
    return drawCard(p)
  }
}

async function drawCard(p: CardProperty, photoUrl?: string): Promise<ArrayBuffer> {
  const { fonts, logo } = await loadAssets()
  const kind = propertyTypeSingular[p.property_type] ?? 'Property'
  const place = [p.city, p.province].filter(Boolean).join(', ')
  const details = specs(p)

  const res = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', fontFamily: 'Inter' }}>
        {/* Photo */}
        <div style={{ display: 'flex', width: 1080, height: 700, background: C.empty }}>
          {photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} width={1080} height={700} style={{ width: 1080, height: 700, objectFit: 'cover' }} alt="" />
          )}
        </div>

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', padding: '52px 72px 0' }}>
          <div style={{ display: 'flex', color: C.green, fontWeight: 600, fontSize: 21, letterSpacing: 4.5, textTransform: 'uppercase' }}>
            {`For sale by owner · ${kind}`}
          </div>
          <div
            style={{
              display: 'flex',
              color: C.ink,
              fontWeight: 700,
              fontSize: 60,
              lineHeight: 1.08,
              letterSpacing: -2,
              marginTop: 18,
              maxHeight: 132,
              overflow: 'hidden',
            }}
          >
            {p.title}
          </div>
          {place && (
            <div style={{ display: 'flex', color: C.text, fontWeight: 400, fontSize: 30, marginTop: 14 }}>{place}</div>
          )}

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 34 }}>
            <div style={{ display: 'flex', color: C.green, fontWeight: 700, fontSize: 76, letterSpacing: -2.5, lineHeight: 1 }}>
              {formatPrice(p.price, p.currency || 'NAD')}
            </div>
            {details.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', color: C.ink, fontWeight: 500, fontSize: 28 }}>
                {details.map((s, i) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                    {i > 0 && <div style={{ width: 1, height: 26, background: C.rule, margin: '0 20px' }} />}
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Roofline signature, the same line as on every Propzuri ad */}
        <div style={{ display: 'flex', marginTop: 'auto' }}>
          <svg width="1080" height="60" viewBox="0 0 1080 60">
            <path d="M0 56 H806 L852 10 L898 56 H1080" fill="none" stroke={C.green} strokeWidth="3" strokeLinejoin="round" />
            <path d="M846 56 L882 20 L918 56" fill="none" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 72px 60px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={184} height={46} style={{ width: 184, height: 46 }} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', color: C.ink, fontWeight: 600, fontSize: 26 }}>propzuri.com</div>
            <div style={{ display: 'flex', color: C.soft, fontWeight: 500, fontSize: 19, marginTop: 4 }}>
              Message the owner directly
            </div>
          </div>
        </div>
      </div>
    ),
    { ...CARD_SIZE, fonts }
  )
  return res.arrayBuffer()
}

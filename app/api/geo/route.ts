import { NextResponse } from 'next/server'

// The visitor's country from Vercel's IP lookup (two-letter code), used once to suggest which
// country's listings to show. Nothing is stored here.
export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  const raw = request.headers.get('x-vercel-ip-country') || ''
  const country = /^[A-Z]{2}$/.test(raw) ? raw : null
  return NextResponse.json({ country }, { headers: { 'Cache-Control': 'private, no-store' } })
}

import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { withRateLimit, uploadRateLimit } from '@/lib/security/rate-limit'
import {
  ACCEPTED_TYPES,
  MAX_AUTHORITY_FILES,
  MAX_DOC_BYTES,
  type DocumentKind,
  type OwnershipDocument,
} from '@/lib/ownership/types'

export const runtime = 'nodejs'
export const maxDuration = 60

const BUCKET = 'ownership-documents'
const KINDS: DocumentKind[] = ['id', 'ownership', 'authority']

/**
 * Upload one proof-of-ownership document (ID, ownership document or authority letter)
 * for the seller's own listing. Files go to a private bucket that only the server can
 * read; moderators see them through short-lived links.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const limited = await withRateLimit(request, uploadRateLimit)
  if (limited) return limited

  const { id: propertyId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })

  const service = createServiceClient()
  const { data: property } = await (service.from('properties') as any)
    .select('id, seller_id')
    .eq('id', propertyId)
    .maybeSingle()
  if (!property || property.seller_id !== user.id) {
    return NextResponse.json({ error: 'Listing not found.' }, { status: 404 })
  }

  const form = await request.formData()
  const kind = form.get('kind') as DocumentKind
  const file = form.get('file')
  if (!KINDS.includes(kind)) return NextResponse.json({ error: 'Unknown document.' }, { status: 400 })
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 })
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Upload a photo (JPG, PNG) or a PDF.' }, { status: 400 })
  }
  if (file.size > MAX_DOC_BYTES) {
    return NextResponse.json({ error: 'That file is too large. Keep it under 4 MB.' }, { status: 400 })
  }

  const { data: existing } = await (service.from('ownership_checks') as any)
    .select('id, status, documents')
    .eq('property_id', propertyId)
    .maybeSingle()
  if (existing?.status === 'verified') {
    return NextResponse.json({ error: 'This listing is already verified.' }, { status: 409 })
  }

  const ext = file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[1].replace('jpeg', 'jpg')
  const path = `${propertyId}/${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error: uploadError } = await service.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })
  if (uploadError) {
    console.error('Ownership document upload failed:', uploadError)
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }

  // ID and ownership document: one each, a new upload replaces the old one.
  // Authority: up to two files (a letter and the owner's ID); a third replaces the oldest.
  const docs: OwnershipDocument[] = existing?.documents ?? []
  const sameKind = docs.filter((d) => d.kind === kind)
  const keepCount = kind === 'authority' ? MAX_AUTHORITY_FILES - 1 : 0
  const replaced = sameKind.slice(0, Math.max(0, sameKind.length - keepCount))
  const next: OwnershipDocument[] = [
    ...docs.filter((d) => !replaced.includes(d)),
    { kind, path, name: file.name.slice(0, 120), uploaded_at: new Date().toISOString() },
  ]
  if (replaced.length) await service.storage.from(BUCKET).remove(replaced.map((d) => d.path))

  const row = { documents: next, updated_at: new Date().toISOString(), documents_deleted_at: null }
  const { error: saveError } = existing
    ? await (service.from('ownership_checks') as any).update(row).eq('id', existing.id)
    : await (service.from('ownership_checks') as any).insert({
        ...row,
        property_id: propertyId,
        seller_id: user.id,
      })
  if (saveError) {
    console.error('Ownership check save failed:', saveError)
    await service.storage.from(BUCKET).remove([path])
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }

  return NextResponse.json({ success: true, kind, name: file.name })
}

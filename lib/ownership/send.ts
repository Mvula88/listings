'use client'

import { compressImage } from '@/lib/client/compress-image'
import { submitOwnershipCheck } from '@/lib/actions/ownership'
import { ACCEPTED_TYPES, MAX_DOC_BYTES, type DocumentKind } from '@/lib/ownership/types'
import type { OwnershipValue } from '@/components/ownership/ownership-fields'

/** Some phones send no file type; work it out from the name. */
function withType(file: File): File {
  if (file.type) return file
  const ext = file.name.split('.').pop()?.toLowerCase()
  const type = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : 'image/jpeg'
  return new File([file], file.name, { type })
}

async function prepare(file: File): Promise<File> {
  const typed = withType(file)
  if (typed.type === 'application/pdf') return typed
  // Photos become JPEGs no wider than 2000 px; this also converts iPhone HEIC photos where the browser can read them
  const small = await compressImage(typed, 2000, 0.85)
  return small.type ? small : withType(small)
}

async function uploadOne(propertyId: string, kind: DocumentKind, file: File) {
  const ready = await prepare(file)
  if (!ACCEPTED_TYPES.includes(ready.type)) {
    throw new Error(`"${file.name}" isn't a photo or PDF we can read. Try a JPG photo or a PDF.`)
  }
  if (ready.size > MAX_DOC_BYTES) throw new Error(`"${file.name}" is too large. Keep it under 4 MB.`)

  const body = new FormData()
  body.append('kind', kind)
  body.append('file', ready)
  const res = await fetch(`/api/properties/${propertyId}/ownership`, { method: 'POST', body })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Upload failed. Please try again.')
  }
}

/** Upload the documents one by one, then send the check for review. */
export async function sendOwnershipProof(
  propertyId: string,
  v: OwnershipValue
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    if (v.idFile) await uploadOne(propertyId, 'id', v.idFile)
    if (v.ownershipFile) await uploadOne(propertyId, 'ownership', v.ownershipFile)
    for (const f of v.authorityFiles) await uploadOne(propertyId, 'authority', f)

    const result = await submitOwnershipCheck(propertyId, {
      actingAs: v.actingAs,
      nameOnDocuments: v.nameOnDocuments,
      ownershipDocType: v.ownershipDocType as Exclude<OwnershipValue['ownershipDocType'], ''>,
      consent: v.consent,
    })
    return result.success ? { ok: true } : { ok: false, error: result.error }
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Upload failed. Please try again.' }
  }
}

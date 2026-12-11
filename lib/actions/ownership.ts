'use server'

import { revalidatePath } from 'next/cache'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getActiveModerator } from '@/lib/moderation/access'
import { createNotification } from '@/lib/notifications/create'
import {
  actingAsOptions,
  ownershipDocOptions,
  reviewChecklist,
  type ActingAs,
  type OwnershipCheck,
  type OwnershipDocType,
  type OwnershipDocument,
} from '@/lib/ownership/types'

const BUCKET = 'ownership-documents'

type Result = { success: true } | { success: false; error: string }

/**
 * The seller sends their proof of ownership for review, after uploading the files
 * through /api/properties/[id]/ownership.
 */
export async function submitOwnershipCheck(
  propertyId: string,
  input: { actingAs: ActingAs; nameOnDocuments: string; ownershipDocType: OwnershipDocType; consent: boolean }
): Promise<Result> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Please sign in again.' }

  if (!actingAsOptions.some((o) => o.value === input.actingAs)) return { success: false, error: 'Choose who is listing.' }
  if (!ownershipDocOptions.some((o) => o.value === input.ownershipDocType)) {
    return { success: false, error: 'Choose the type of ownership document.' }
  }
  const name = (input.nameOnDocuments || '').trim().slice(0, 160)
  if (name.length < 3) return { success: false, error: 'Enter the name as it appears on the ownership document.' }
  if (!input.consent) return { success: false, error: 'Please confirm the declaration.' }

  const service = createServiceClient()
  const { data: property } = await (service.from('properties') as any)
    .select('id, seller_id, title')
    .eq('id', propertyId)
    .maybeSingle()
  if (!property || property.seller_id !== user.id) return { success: false, error: 'Listing not found.' }

  const { data: check } = await (service.from('ownership_checks') as any)
    .select('id, status, documents')
    .eq('property_id', propertyId)
    .maybeSingle()
  if (!check) return { success: false, error: 'Upload your ID and ownership document first.' }
  if (check.status === 'verified') return { success: false, error: 'This listing is already verified.' }

  const docs: OwnershipDocument[] = check.documents || []
  const has = (kind: string) => docs.some((d) => d.kind === kind)
  if (!has('id')) return { success: false, error: 'Upload a photo of your ID.' }
  if (!has('ownership')) return { success: false, error: 'Upload your ownership document.' }
  if (input.actingAs !== 'owner' && !has('authority')) {
    return { success: false, error: 'Upload the letter that shows you may sell this property.' }
  }

  const now = new Date().toISOString()
  const { error } = await (service.from('ownership_checks') as any)
    .update({
      acting_as: input.actingAs,
      name_on_documents: name,
      ownership_doc_type: input.ownershipDocType,
      status: 'submitted',
      consent_at: now,
      submitted_at: now,
      updated_at: now,
    })
    .eq('id', check.id)
  if (error) {
    console.error('Submit ownership check failed:', error)
    return { success: false, error: 'Could not send your documents. Please try again.' }
  }

  revalidatePath('/properties')
  revalidatePath(`/properties/${propertyId}/ownership`)
  revalidatePath(`/moderator/listings/${propertyId}`)
  return { success: true }
}

/** The ownership check for a listing, with short-lived links to the documents (moderators only). */
export async function getOwnershipCheckForReview(propertyId: string): Promise<{
  check: OwnershipCheck | null
  links: { kind: string; name: string; url: string | null; isPdf: boolean }[]
}> {
  const moderator = await getActiveModerator()
  if (!moderator) return { check: null, links: [] }

  const service = createServiceClient()
  const { data: check } = await (service.from('ownership_checks') as any)
    .select('*')
    .eq('property_id', propertyId)
    .maybeSingle()
  if (!check) return { check: null, links: [] }

  const docs: OwnershipDocument[] = check.documents || []
  const links = await Promise.all(
    docs.map(async (d) => {
      const { data } = await service.storage.from(BUCKET).createSignedUrl(d.path, 60 * 15)
      return { kind: d.kind, name: d.name, url: data?.signedUrl ?? null, isPdf: d.path.endsWith('.pdf') }
    })
  )
  return { check: check as OwnershipCheck, links }
}

/**
 * A moderator decides on the proof of ownership. The documents are deleted on every
 * decision; only the outcome, the reviewer and what they checked are kept.
 */
export async function decideOwnershipCheck(
  propertyId: string,
  decision: 'verified' | 'needs_more' | 'rejected',
  notes: string,
  checks: Record<string, boolean>
): Promise<Result> {
  const moderator = await getActiveModerator()
  if (!moderator) return { success: false, error: 'Moderator access required.' }
  if (!['verified', 'needs_more', 'rejected'].includes(decision)) return { success: false, error: 'Unknown decision.' }

  const cleanNotes = (notes || '').trim().slice(0, 1000)
  if (decision !== 'verified' && cleanNotes.length < 5) {
    return { success: false, error: 'Tell the seller what is missing or wrong.' }
  }
  const checksDone = Object.fromEntries(reviewChecklist.map((c) => [c.key, Boolean(checks?.[c.key])]))
  if (decision === 'verified' && !Object.values(checksDone).every(Boolean)) {
    return { success: false, error: 'Tick every check before verifying.' }
  }

  const service = createServiceClient()
  const [{ data: check }, { data: property }] = await Promise.all([
    (service.from('ownership_checks') as any).select('id, status, documents').eq('property_id', propertyId).maybeSingle(),
    (service.from('properties') as any).select('id, title, seller_id').eq('id', propertyId).maybeSingle(),
  ])
  if (!check || !property) return { success: false, error: 'No proof of ownership was sent for this listing.' }
  if (check.status !== 'submitted') return { success: false, error: 'There is nothing waiting for review.' }

  const now = new Date().toISOString()
  const { error } = await (service.from('ownership_checks') as any)
    .update({
      status: decision,
      reviewer_notes: decision === 'verified' ? null : cleanNotes,
      checks_done: checksDone,
      reviewed_by: moderator.userId,
      reviewed_at: now,
      updated_at: now,
    })
    .eq('id', check.id)
  if (error) {
    console.error('Ownership decision failed:', error)
    return { success: false, error: 'Could not save the decision.' }
  }

  await (service.from('properties') as any)
    .update(
      decision === 'verified'
        ? { is_verified: true, verified_at: now, verification_level: 'standard' }
        : { is_verified: false, verified_at: null, verification_level: 'none' }
    )
    .eq('id', propertyId)

  // Delete the documents now that the decision is made
  await deleteDocuments(check.id, check.documents || [])

  await (service.from('moderation_audit') as any).insert({
    property_id: propertyId,
    reviewer_id: moderator.userId,
    action: decision === 'verified' ? 'owner_verified' : decision === 'needs_more' ? 'owner_needs_more' : 'owner_rejected',
    notes: cleanNotes || null,
  })

  const messages = {
    verified: {
      title: 'Ownership confirmed',
      message: `We checked your documents for "${property.title}" and confirmed you may sell it. Your documents have been deleted.`,
    },
    needs_more: {
      title: 'We need a bit more to confirm ownership',
      message: `About "${property.title}": ${cleanNotes} Your earlier documents have been deleted, so please upload them again.`,
    },
    rejected: {
      title: 'We could not confirm ownership',
      message: `About "${property.title}": ${cleanNotes} The listing can't go live. Your documents have been deleted.`,
    },
  }[decision]
  await createNotification({
    userId: property.seller_id,
    type: 'ownership_check',
    ...messages,
    data: { property_id: propertyId, property_title: property.title },
  })

  revalidatePath(`/moderator/listings/${propertyId}`)
  revalidatePath('/moderator/listings')
  revalidatePath(`/properties/${propertyId}`)
  return { success: true }
}

async function deleteDocuments(checkId: string, docs: OwnershipDocument[]) {
  const service = createServiceClient()
  if (docs.length) {
    const { error } = await service.storage.from(BUCKET).remove(docs.map((d) => d.path))
    if (error) console.error('Deleting ownership documents failed:', error)
  }
  await (service.from('ownership_checks') as any)
    .update({ documents: [], documents_deleted_at: new Date().toISOString() })
    .eq('id', checkId)
}

import { createServiceClient } from '@/lib/supabase/server'

/**
 * Deletes an account for good. Server-only (not a 'use server' file): callers check who is asking.
 *
 * The database does the rest when the login is deleted (see migration 20261213000005):
 * the profile, listings, enquiries, offers, viewings, saved items and notifications go;
 * deals, payments, deal documents and messages already sent stay, without the person's id.
 * Here we also remove the listing photos and any ownership documents from storage.
 */
export async function deleteAccountCompletely(
  userId: string
): Promise<{ success: true } | { success: false; error: string }> {
  const service = createServiceClient()

  // Staff are removed by a super admin first, so Propzuri is never left without one
  const { data: staff } = await (service.from('admin_profiles') as any)
    .select('id')
    .eq('id', userId)
    .eq('is_active', true)
    .maybeSingle()
  if (staff) {
    return { success: false, error: 'Staff accounts must be removed by a super admin first.' }
  }

  // A deal in progress needs both people until the conveyancers finish
  const { count: openDeals } = await (service.from('transactions') as any)
    .select('id', { count: 'exact', head: true })
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .not('status', 'in', '(completed,cancelled)')
  if ((openDeals ?? 0) > 0) {
    return {
      success: false,
      error: 'You have a property deal in progress. Finish or cancel it with your conveyancer before deleting your account.',
    }
  }

  // Files to remove once the account is gone (the rows that point to them are deleted with it)
  const { data: listings } = await (service.from('properties') as any).select('id').eq('seller_id', userId)
  const listingIds: string[] = (listings || []).map((l: { id: string }) => l.id)
  const listFolder = async (bucket: string, folder: string) => {
    const { data } = await service.storage.from(bucket).list(folder, { limit: 1000 })
    return (data || []).map((f) => `${folder}/${f.name}`)
  }
  const photoPaths: string[] = []
  const ownershipPaths: string[] = []
  for (const id of listingIds) {
    photoPaths.push(...(await listFolder('property-images', id)))
    ownershipPaths.push(...(await listFolder('ownership-documents', id)))
  }

  const { error } = await service.auth.admin.deleteUser(userId)
  if (error) {
    console.error('Account deletion failed:', error)
    return { success: false, error: 'We could not delete your account. Please contact us and we will do it for you.' }
  }

  if (photoPaths.length) await service.storage.from('property-images').remove(photoPaths)
  if (ownershipPaths.length) await service.storage.from('ownership-documents').remove(ownershipPaths)

  return { success: true }
}

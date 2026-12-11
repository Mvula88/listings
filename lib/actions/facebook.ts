'use server'

import { createClient, createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { postPropertyToFacebookAs, type FacebookPostResult } from '@/lib/facebook/post-property'

/** The "Post to Facebook" button for moderators and admins. */
export async function postPropertyToFacebook(propertyId: string): Promise<FacebookPostResult> {
  // Server actions can be called directly, so check the caller here, not just in the page layout.
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in again.' }

  const { data: admin } = await (createServiceClient().from('admin_profiles') as any)
    .select('id')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle()
  if (!admin) return { ok: false, error: 'Only moderators and admins can post to Facebook.' }

  const result = await postPropertyToFacebookAs(propertyId, user.id, false)
  revalidatePath(`/moderator/listings/${propertyId}`)
  revalidatePath(`/admin/properties/${propertyId}`)
  return result
}

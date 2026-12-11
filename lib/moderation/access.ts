import { createClient, createServiceClient } from '@/lib/supabase/server'

/**
 * The signed-in user, if they are an active admin or moderator.
 * Server-only (not a 'use server' file): call it at the top of every moderator action.
 */
export async function getActiveModerator(): Promise<{ userId: string } | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await (createServiceClient().from('admin_profiles') as any)
    .select('id')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle()
  return data ? { userId: user.id } : null
}

import { createClient } from '@/lib/supabase/server'
import { HomeHeader } from '@/components/home/home-header'

/** Header for public pages: the same header as the homepage and /sell. */
export async function AuthHeaderServer() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let name: string | null = null
  if (user) {
    const { data } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
    name = (data as { full_name?: string } | null)?.full_name ?? user.email ?? null
  }

  return <HomeHeader signedIn={Boolean(user)} name={name} sellHref={user ? '/properties/new' : '/sell'} />
}

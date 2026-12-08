'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/**
 * Client-side check for the free launch period (no platform fees, no paid boosts).
 * Server code should use isFreeLaunch() from '@/lib/settings' instead.
 * Defaults to true, matching the server default, until the setting is read.
 */
export function useFreeLaunch(): boolean {
  const [freeLaunch, setFreeLaunch] = useState(true)

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()
    ;(supabase.from('platform_settings') as any)
      .select('value')
      .eq('key', 'free_launch_mode')
      .maybeSingle()
      .then(({ data }: { data: { value: unknown } | null }) => {
        if (cancelled || !data) return
        setFreeLaunch(data.value === true || data.value === 'true')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return freeLaunch
}

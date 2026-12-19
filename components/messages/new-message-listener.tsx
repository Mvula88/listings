'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

/** Fired on window whenever a message arrives for this user or one of theirs is read. */
export const MESSAGES_CHANGED_EVENT = 'pz:messages-changed'

/**
 * Mounted once per page for signed-in people. Listens live for messages sent to
 * them: pops up "New message" (unless that chat is already open) and tells the
 * menu badge and the Messages page to refresh.
 */
export function NewMessageListener() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  // The handler is set up once, so it reads the current page through a ref
  const openConversation = useRef<string | null>(null)
  openConversation.current = pathname === '/messages' ? searchParams.get('conversation') : null

  useEffect(() => {
    const supabase = createClient()
    let channel: ReturnType<typeof supabase.channel> | null = null
    let cancelled = false

    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const userId = session?.user?.id
      if (!userId || cancelled) return
      // The live connection must carry the login, or the privacy rules hide every message
      await supabase.realtime.setAuth(session.access_token)
      if (cancelled) return

      channel = supabase
        .channel(`inbox:${userId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `recipient_id=eq.${userId}` },
          async (payload) => {
            const msg = payload.new as { conversation_id: string; sender_id: string; content: string }
            window.dispatchEvent(new Event(MESSAGES_CHANGED_EVENT))
            if (openConversation.current === msg.conversation_id) return

            const { data: sender } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', msg.sender_id)
              .maybeSingle<{ full_name: string | null }>()
            const preview = msg.content.length > 80 ? `${msg.content.slice(0, 80)}…` : msg.content
            toast(`New message from ${sender?.full_name || 'someone'}`, {
              description: preview,
              duration: 8000,
              action: {
                label: 'Open',
                onClick: () => router.push(`/messages?conversation=${msg.conversation_id}`),
              },
            })
          }
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'messages', filter: `recipient_id=eq.${userId}` },
          () => window.dispatchEvent(new Event(MESSAGES_CHANGED_EVENT))
        )
        .subscribe()
    })()

    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
    }
  }, [router])

  return null
}

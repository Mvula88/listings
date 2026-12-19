import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { MessagesView } from '@/components/messages/messages-view'
import { MessageSquare } from 'lucide-react'

export default async function MessagesPage({
  searchParams
}: {
  searchParams: Promise<{ conversation?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get user's conversations
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      *,
      property:properties (
        id,
        title,
        property_images (
          url
        )
      ),
      messages (
        id,
        content,
        created_at,
        sender_id,
        read
      )
    `)
    .contains('participants', [user.id])
    .order('created_at', { ascending: false })

  // Get participants info for each conversation
  const conversationsWithParticipants = await Promise.all(
    (conversations || []).map(async (conv: any) => {
      const otherParticipantId = conv.participants.find((id: string) => id !== user.id)

      const { data: participant } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .eq('id', otherParticipantId)
        .single()

      // Get last message
      const lastMessage = conv.messages
        ?.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]

      // Count unread messages
      const unreadCount = conv.messages
        ?.filter((m: any) => m.sender_id !== user.id && !m.read).length || 0

      return {
        ...conv,
        participant,
        lastMessage,
        unreadCount
      }
    })
  )

  // The conversation with the latest message first, as in a messaging app
  const lastActivity = (c: any) => new Date(c.lastMessage?.created_at || c.created_at).getTime()
  conversationsWithParticipants.sort((a, b) => lastActivity(b) - lastActivity(a))

  const selectedConversationId = params.conversation || null

  return conversationsWithParticipants.length > 0 ? (
    // Desktop: fits inside the dashboard layout (top bar 72px, page padding 64px). Phones: the list
    // flows with the page and an open conversation goes full screen (see MessagesView).
    <div className="md:h-[calc(100vh-136px)] md:min-h-[420px]">
      <MessagesView
        conversations={conversationsWithParticipants}
        currentUserId={user.id}
        selectedConversationId={selectedConversationId}
      />
    </div>
  ) : (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Messages</h1>
        <p className="mt-1 text-[15px] text-graphite">Your conversations with buyers and sellers.</p>
      </header>
      <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-12 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mint">
          <MessageSquare className="h-6 w-6 text-brand-600" aria-hidden />
        </span>
        <p className="text-[16px] font-semibold text-charcoal">No messages yet</p>
        <p className="mx-auto mt-1 max-w-sm text-[14px] text-graphite">
          Contact a seller about a property, or reply to an enquiry about your listing, to start a conversation.
        </p>
        <Link
          href="/browse"
          className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
        >
          Browse properties
        </Link>
      </div>
    </div>
  )
}

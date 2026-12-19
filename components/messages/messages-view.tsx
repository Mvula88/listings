'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { MessageList } from './message-list'
import { MessageThread } from './message-thread'
import { MessageSquare } from 'lucide-react'
import { MESSAGES_CHANGED_EVENT } from './new-message-listener'

interface MessagesViewProps {
  conversations: any[]
  currentUserId: string
  selectedConversationId: string | null
}

export function MessagesView({
  conversations,
  currentUserId,
  selectedConversationId
}: MessagesViewProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  // null until measured, so phones never flash the two-column desktop layout
  const [isMobile, setIsMobile] = useState<boolean | null>(null)

  // A new message anywhere: reload the list so it moves to the top with its unread count
  useEffect(() => {
    const refresh = () => router.refresh()
    window.addEventListener(MESSAGES_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(MESSAGES_CHANGED_EVENT, refresh)
  }, [router])

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const selectedConversation = selectedConversationId
    ? conversations.find(c => c.id === selectedConversationId)
    : null

  const handleBack = () => {
    router.push('/messages')
  }

  const listHeader = (
    <div className="border-b border-hairline px-4 py-3.5">
      <h1 className="text-[22px] font-extrabold tracking-[-0.015em] text-navy">Messages</h1>
      <p className="text-[13px] text-graphite">
        {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
      </p>
    </div>
  )

  if (isMobile === null) {
    return <div className="h-full" aria-busy="true" />
  }

  // Phone: an open conversation takes the whole screen, like a messaging app
  if (isMobile) {
    if (selectedConversation) {
      return (
        <div className="fixed inset-0 z-[60] flex h-[100dvh] flex-col bg-white">
          <MessageThread
            conversation={selectedConversation}
            currentUserId={currentUserId}
            onBack={handleBack}
            isMobile={true}
          />
        </div>
      )
    }

    return (
      <div className="flex flex-col overflow-hidden rounded-[14px] border border-hairline bg-white">
        {listHeader}
        <div>
          <MessageList
            conversations={conversations}
            currentUserId={currentUserId}
            selectedId={selectedConversationId || undefined}
          />
        </div>
      </div>
    )
  }

  // Desktop view: list on the left, conversation on the right
  return (
    <div className="flex h-full overflow-hidden rounded-[14px] border border-hairline bg-white">
      <div className="flex w-80 flex-col border-r border-hairline lg:w-96">
        {listHeader}
        <div className="flex-1 overflow-y-auto">
          <MessageList
            conversations={conversations}
            currentUserId={currentUserId}
            selectedId={selectedConversationId || undefined}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {selectedConversation ? (
          <MessageThread
            conversation={selectedConversation}
            currentUserId={currentUserId}
            isMobile={false}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#fafafa]">
            <div className="p-8 text-center">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mint">
                <MessageSquare className="h-6 w-6 text-brand-600" aria-hidden />
              </span>
              <p className="text-[16px] font-semibold text-charcoal">Choose a conversation</p>
              <p className="mx-auto mt-1 max-w-xs text-[14px] text-graphite">
                Pick a conversation on the left to read and reply.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

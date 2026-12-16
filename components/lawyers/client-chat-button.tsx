'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import { openClientConversation, openDealLawyerConversation } from '@/lib/actions/conveyancers'

/** Opens the Propzuri chat with a client, so lawyer and client talk on the platform. */
export function ClientChatButton({ clientId, clientName }: { clientId: string; clientName: string }) {
  return <ChatButton label={`Message ${clientName} on Propzuri`} open={() => openClientConversation(clientId)} />
}

/** A buyer or seller opens the Propzuri chat with a conveyancer on their deal. */
export function LawyerChatButton({ transactionId, lawyerId, lawyerName }: { transactionId: string; lawyerId: string; lawyerName: string }) {
  return (
    <ChatButton
      label={`Message ${lawyerName} on Propzuri`}
      open={() => openDealLawyerConversation(transactionId, lawyerId)}
      size="small"
    />
  )
}

function ChatButton({
  label,
  open: start,
  size = 'normal',
}: {
  label: string
  open: () => Promise<{ success: true; conversationId: string } | { success: false; error: string }>
  size?: 'normal' | 'small'
}) {
  const router = useRouter()
  const [opening, setOpening] = useState(false)

  async function open() {
    setOpening(true)
    try {
      const result = await start()
      if (result.success) {
        router.push(`/messages?conversation=${result.conversationId}`)
        return
      }
      toast.error(result.error)
    } catch {
      toast.error('Could not open the chat. Please try again.')
    }
    setOpening(false)
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={opening}
      aria-label={label}
      className={`flex items-center justify-center gap-2 rounded-[10px] bg-brand-600 font-semibold text-white hover:bg-brand-700 disabled:opacity-70 ${
        size === 'small' ? 'h-8 px-2.5 text-[13px]' : 'h-10 px-3 text-[14px]'
      }`}
    >
      {opening ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <MessageSquare className="h-4 w-4" aria-hidden />}
      <span className={size === 'small' ? '' : 'hidden sm:inline'}>Message</span>
    </button>
  )
}

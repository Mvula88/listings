'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils/cn'
import { formatRelativeTime } from '@/lib/utils/format'
import { Send, User, Home, ArrowLeft, Loader2, Check, CheckCheck, MoreVertical, ShieldAlert } from 'lucide-react'
import { mentionsMoney } from '@/lib/safety/money-words'
import { ReportButton } from '@/components/safety/report-button'
import Link from 'next/link'
import Image from 'next/image'
import { sendMessage as sendMessageAction, type Message } from '@/lib/actions/messages'
import { useToast } from '@/lib/hooks/use-toast'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ContactBlockedNotice } from '@/components/safety/contact-blocked-notice'
import { contactDetailsError } from '@/lib/safety/contact-details'

interface MessageThreadProps {
  conversation: any
  currentUserId: string
  onBack?: () => void
  isMobile?: boolean
}

export function MessageThread({ conversation, currentUserId, onBack, isMobile = false }: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const supabase = createClient()
  const { toast } = useToast()
  // A refused phone number or email: shown by the text box, not as a pop-up
  const [blocked, setBlocked] = useState<string | null>(null)

  useEffect(() => {
    async function loadMessages() {
      setLoading(true)
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation.id)
        .order('created_at', { ascending: true })

      if (data) {
        setMessages(data)
      }
      setLoading(false)
    }

    async function markMessagesAsRead() {
      await (supabase.from('messages') as any)
        .update({ read: true })
        .eq('conversation_id', conversation.id)
        .eq('recipient_id', currentUserId)
        .eq('read', false)
    }

    loadMessages()
    markMessagesAsRead()

    // Subscribe to new messages and read receipts. The live connection must carry the user's
    // login first, otherwise the privacy rules hide every message from it and nothing arrives.
    let channel: ReturnType<typeof supabase.channel> | null = null
    let cancelled = false
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) await supabase.realtime.setAuth(session.access_token)
      if (cancelled) return
      channel = supabase
          .channel(`messages:${conversation.id}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'messages',
              filter: `conversation_id=eq.${conversation.id}`
            },
            (payload) => {
              const incoming = payload.new as Message
              setMessages(prev => {
                if (prev.some(m => m.id === incoming.id)) return prev
                // My own message can arrive here before the send finishes: swap out its placeholder
                if (incoming.sender_id === currentUserId) {
                  const temp = prev.findIndex(m => m.id.startsWith('temp-') && m.content === incoming.content)
                  if (temp !== -1) return prev.map((m, i) => (i === temp ? incoming : m))
                }
                return [...prev, incoming]
              })
              if (incoming.sender_id !== currentUserId) {
                markMessagesAsRead()
              }
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'messages',
              filter: `conversation_id=eq.${conversation.id}`
            },
            (payload) => {
              // The other person read my message: one tick becomes two
              const updated = payload.new as Message
              setMessages(prev => prev.map(m => (m.id === updated.id ? { ...m, ...updated } : m)))
            }
          )
          .subscribe()
    })()

    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
    }
  }, [conversation.id, currentUserId, supabase])

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }, [newMessage])

  async function sendMessage() {
    if (!newMessage.trim() || sending) return

    setSending(true)
    const messageContent = newMessage.trim()
    setNewMessage('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    // Create optimistic message
    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: conversation.id,
      sender_id: currentUserId,
      recipient_id: conversation.participant?.id,
      content: messageContent,
      read: false,
      created_at: new Date().toISOString(),
    }

    setMessages(prev => [...prev, optimisticMessage])

    try {
      const result = await sendMessageAction(conversation.id, messageContent)

      if (!result.success) {
        const refused = contactDetailsError(result.error)
        if (refused) setBlocked(refused)
        else toast.error(result.error || 'Failed to send message')
        setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id))
        setNewMessage(messageContent)
      } else if (result.message) {
        const realMessage = result.message
        setMessages(prev =>
          // The live update may already have added it
          prev.some(m => m.id === realMessage.id)
            ? prev.filter(m => m.id !== optimisticMessage.id)
            : prev.map(m => (m.id === optimisticMessage.id ? realMessage : m))
        )
      }
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
      setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id))
      setNewMessage(messageContent)
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // On phones Enter makes a new line; the send button sends
    if (e.key === 'Enter' && !e.shiftKey && !isMobile) {
      e.preventDefault()
      sendMessage()
    }
  }

  const initials = conversation.participant?.full_name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Group messages by date
  const groupedMessages = messages.reduce((groups: { date: string; messages: Message[] }[], message) => {
    const date = new Date(message.created_at).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
    const lastGroup = groups[groups.length - 1]

    if (lastGroup && lastGroup.date === date) {
      lastGroup.messages.push(message)
    } else {
      groups.push({ date, messages: [message] })
    }
    return groups
  }, [])

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className={cn('flex shrink-0 items-center border-b border-hairline', isMobile ? 'gap-2 px-2 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]' : 'gap-3 px-4 py-3')}>
        {isMobile && onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="-ml-2 h-11 w-11 shrink-0 rounded-full" aria-label="Back to conversations">
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </Button>
        )}

        <Avatar className="h-10 w-10 shrink-0">
          <AvatarImage src={conversation.participant?.avatar_url} />
          <AvatarFallback className="bg-mint text-brand-700 font-medium">
            {initials || <User className="h-4 w-4" />}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-charcoal">
            {conversation.participant?.full_name || 'Unknown User'}
          </h2>
          {conversation.property && (
            <Link
              href={`/properties/${conversation.property.id}`}
              className="flex items-center gap-1 truncate text-[12px] text-graphite hover:text-charcoal hover:underline"
            >
              <Home className="h-3 w-3 shrink-0" />
              <span className="truncate">{conversation.property.title}</span>
            </Link>
          )}
        </div>

        {conversation.property?.property_images?.[0] && (
          <Link
            href={`/properties/${conversation.property.id}`}
            className="relative hidden h-10 w-10 shrink-0 overflow-hidden rounded-[10px] bg-photo-empty sm:block"
          >
            <Image
              src={conversation.property.property_images[0].url}
              alt={conversation.property.title}
              fill
              className="object-cover"
              sizes="40px"
            />
          </Link>
        )}

        {conversation.participant?.id && (
          <ReportButton
            target="user"
            targetId={conversation.participant.id}
            signedIn
            loginNext="/messages"
            label={isMobile ? '' : 'Report'}
            className="shrink-0 rounded-full px-2 py-2 no-underline hover:bg-[#f4f4f4] hover:no-underline"
          />
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full" aria-label="More options">
              <MoreVertical className="h-5 w-5" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {conversation.property && (
              <DropdownMenuItem asChild>
                <Link href={`/properties/${conversation.property.id}`}>
                  View property
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-[#fafafa] p-4"
      >
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-graphite" />
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-graphite mb-2">No messages yet</p>
              <p className="text-sm text-graphite">Send a message to start the conversation</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Standing safety reminder */}
            <div className="mx-auto flex max-w-md items-start gap-2 rounded-[12px] border border-hairline bg-white px-3 py-2.5 text-[12px] leading-relaxed text-graphite">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-charcoal" aria-hidden />
              <span>
                Keep your chat on Propzuri. Never pay anyone directly: money for a property only goes into the
                conveyancer&apos;s trust account.
              </span>
            </div>
            {groupedMessages.map((group, groupIndex) => (
              <div key={group.date}>
                {/* Date separator */}
                <div className="flex items-center justify-center mb-4">
                  <div className="rounded-full border border-hairline bg-white px-3 py-1 text-[12px] text-graphite">
                    {group.date}
                  </div>
                </div>

                {/* Messages for this date */}
                <div className="space-y-3">
                  {group.messages.map((message, messageIndex) => {
                    const isOwn = message.sender_id === currentUserId
                    const isTemp = message.id.startsWith('temp-')
                    const prevMessage = messageIndex > 0 ? group.messages[messageIndex - 1] : null
                    const showAvatar = !isOwn && (!prevMessage || prevMessage.sender_id !== message.sender_id)

                    return (
                      <div
                        key={message.id}
                        className={cn(
                          'flex items-end gap-2',
                          isOwn ? 'justify-end' : 'justify-start'
                        )}
                      >
                        {/* Avatar for other person */}
                        {!isOwn && (
                          <div className="w-8 shrink-0">
                            {showAvatar && (
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={conversation.participant?.avatar_url} />
                                <AvatarFallback className="bg-mint text-brand-700 text-xs">
                                  {initials || <User className="h-3 w-3" />}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        )}

                        {/* Message bubble, with a warning under money talk from the other person */}
                        <div className={cn('flex max-w-[85%] flex-col sm:max-w-[70%]', isOwn ? 'items-end' : 'items-start')}>
                        <div
                          className={cn(
                            'rounded-2xl px-4 py-2.5',
                            isOwn
                              ? 'rounded-br-md bg-brand-600 text-white'
                              : 'rounded-bl-md border border-hairline bg-white text-charcoal',
                            isTemp && 'opacity-70'
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-[14px]">
                            {message.content}
                          </p>
                          <div className={cn(
                            'flex items-center justify-end gap-1 mt-1',
                            isOwn ? 'text-white/75' : 'text-graphite'
                          )}>
                            <span className="text-[10px]">
                              {new Date(message.created_at).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })}
                            </span>
                            {isOwn && (
                              isTemp ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : message.read ? (
                                <CheckCheck className="h-3.5 w-3.5" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )
                            )}
                          </div>
                        </div>
                        {!isOwn && mentionsMoney(message.content) && (
                          <p className="mt-1.5 flex items-start gap-1.5 rounded-[10px] border border-hairline bg-[#faf9f6] px-3 py-2 text-[12px] leading-snug text-charcoal">
                            <ShieldAlert className="mt-px h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden />
                            <span>
                              Careful: never pay a seller or anyone directly, and don&apos;t share bank details. Money only
                              goes to the conveyancer&apos;s trust account.
                            </span>
                          </p>
                        )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="shrink-0 border-t border-hairline bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <ContactBlockedNotice message={blocked} className="mb-2" />
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value)
              setBlocked(null)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a message"
            aria-label="Message"
            disabled={sending}
            className="min-h-[44px] max-h-[120px] resize-none rounded-[22px] border-hairline bg-white text-[16px] md:text-[14px] focus-visible:ring-1 focus-visible:ring-brand-600"
            rows={1}
          />
          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim() || sending}
            size="icon"
            className="h-11 w-11 shrink-0 rounded-full"
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        <p className="mt-2 hidden text-center text-[11px] text-graphite md:block">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils/cn'
import { formatRelativeTime } from '@/lib/utils/format'
import { User, Home, Check, CheckCheck } from 'lucide-react'
import type { Conversation } from '@/lib/types'

interface MessageListProps {
  conversations: Conversation[]
  currentUserId: string
  selectedId?: string
}

export function MessageList({ conversations, currentUserId, selectedId }: MessageListProps) {
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-[14px] text-graphite">No conversations yet</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-hairline">
      {conversations.map((conversation: any) => {
        const isSelected = conversation.id === selectedId
        const hasUnread = conversation.unreadCount > 0
        const initials = conversation.participant?.full_name
          ?.split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)

        const isOwnLastMessage = conversation.lastMessage?.sender_id === currentUserId

        return (
          <Link
            key={conversation.id}
            href={`/messages?conversation=${conversation.id}`}
            className={cn(
              'block border-l-[3px] border-l-transparent p-4 transition-colors',
              'hover:bg-[#fafafa]',
              isSelected && 'border-l-brand-600 bg-mint hover:bg-mint',
              hasUnread && !isSelected && 'bg-[#fafafa]'
            )}
          >
            <div className="flex gap-3">
              {/* Avatar with online indicator potential */}
              <div className="relative flex-shrink-0">
                <Avatar className="h-11 w-11">
                  <AvatarImage src={conversation.participant?.avatar_url} />
                  <AvatarFallback className="bg-mint text-brand-700 font-medium">
                    {initials || <User className="h-5 w-5" />}
                  </AvatarFallback>
                </Avatar>
                {hasUnread && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1">
                    <span className="text-[11px] font-bold text-white">
                      {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                    </span>
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Header row */}
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <h3 className={cn(
                    'truncate text-[15px] font-medium text-charcoal',
                    hasUnread && 'font-semibold'
                  )}>
                    {conversation.participant?.full_name || 'Unknown User'}
                  </h3>
                  {conversation.lastMessage && (
                    <span className={cn(
                      'text-xs flex-shrink-0',
                      hasUnread ? 'font-medium text-brand-700' : 'text-graphite'
                    )}>
                      {formatRelativeTime(conversation.lastMessage.created_at)}
                    </span>
                  )}
                </div>

                {/* Property info */}
                {conversation.property && (
                  <div className="flex items-center gap-1.5 mb-1">
                    <Home className="h-3 w-3 text-graphite flex-shrink-0" />
                    <p className="text-xs text-graphite truncate">
                      {conversation.property.title}
                    </p>
                  </div>
                )}

                {/* Last message preview */}
                {conversation.lastMessage && (
                  <div className="flex items-start gap-1.5">
                    {isOwnLastMessage && (
                      <span className="flex-shrink-0 mt-0.5">
                        {conversation.lastMessage.read ? (
                          <CheckCheck className="h-3.5 w-3.5 text-brand-600" aria-label="Read" />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-graphite" aria-label="Sent" />
                        )}
                      </span>
                    )}
                    <p className={cn(
                      'text-sm line-clamp-2',
                      hasUnread ? 'text-charcoal' : 'text-graphite'
                    )}>
                      {isOwnLastMessage && <span className="text-graphite">You: </span>}
                      {conversation.lastMessage.content}
                    </p>
                  </div>
                )}
              </div>

              {/* Property thumbnail */}
              {conversation.property?.property_images?.[0] && (
                <div className="relative hidden h-14 w-14 flex-shrink-0 overflow-hidden rounded-[10px] bg-photo-empty sm:block">
                  <Image
                    src={conversation.property.property_images[0].url}
                    alt={conversation.property.title}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}

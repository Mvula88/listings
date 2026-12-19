import { ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/**
 * Shown right by the text box when a phone number or email address was refused,
 * so people see why their message did not go and can edit it.
 */
export function ContactBlockedNotice({ message, className }: { message: string | null; className?: string }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className={cn(
        'flex items-start gap-2 rounded-[10px] border border-hairline bg-[#faf9f6] px-3 py-2.5 text-[13px] leading-snug text-charcoal',
        className
      )}
    >
      <ShieldAlert className="mt-px h-4 w-4 shrink-0 text-red-600" aria-hidden />
      <span>{message}</span>
    </p>
  )
}

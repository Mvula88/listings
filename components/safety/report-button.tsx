'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Flag, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { reportContent } from '@/lib/actions/reports'
import { reportReasons, type ReportTarget } from '@/lib/reports/reasons'
import { cn } from '@/lib/utils/cn'

/** "Report this listing" / "Report this person": a short form that goes to the Propzuri team. */
export function ReportButton({
  target,
  targetId,
  signedIn,
  loginNext,
  label,
  className,
}: {
  target: ReportTarget
  targetId: string
  signedIn: boolean
  /** Where to come back to after signing in */
  loginNext: string
  label?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const text = label ?? (target === 'property' ? 'Report this listing' : 'Report this person')
  const trigger = cn(
    'inline-flex items-center gap-1.5 text-[13px] font-medium text-graphite underline-offset-2 hover:text-charcoal hover:underline',
    className
  )

  if (!signedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(loginNext)}`} className={trigger}>
        <Flag className="h-3.5 w-3.5" aria-hidden />
        {text}
      </Link>
    )
  }

  const send = async () => {
    if (!reason) {
      setError('Choose a reason.')
      return
    }
    setSending(true)
    setError(null)
    const result = await reportContent({ target, targetId, reason, details })
    setSending(false)
    if (!result.success) {
      setError(result.error)
      return
    }
    setSent(true)
    setReason('')
    setDetails('')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setSent(false)
          setError(null)
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className={trigger}
          aria-label={text ? undefined : target === 'property' ? 'Report this listing' : 'Report this person'}
          title={text ? undefined : 'Report'}
        >
          <Flag className={text ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'} aria-hidden />
          {text}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        {sent ? (
          <div className="space-y-4 text-center">
            <DialogHeader>
              <DialogTitle className="text-center">Thank you</DialogTitle>
              <DialogDescription className="text-center">
                Our team will look into it. If you were asked to pay money, do not pay.
              </DialogDescription>
            </DialogHeader>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-hairline text-[15px] font-medium text-charcoal hover:bg-[#f4f4f4]"
            >
              Close
            </button>
          </div>
        ) : (
          <>
        <DialogHeader>
          <DialogTitle>{text}</DialogTitle>
          <DialogDescription>
            Only the Propzuri team sees this. The {target === 'property' ? 'seller' : 'person'} is not told who reported it.
          </DialogDescription>
        </DialogHeader>
        <fieldset className="space-y-2">
          <legend className="sr-only">Reason</legend>
          {reportReasons[target].map((r) => (
            <label
              key={r.value}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-[10px] border px-3 py-2.5 text-[14px]',
                reason === r.value ? 'border-brand-600 bg-mint/50' : 'border-hairline'
              )}
            >
              <input
                type="radio"
                name="report-reason"
                value={r.value}
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
                className="h-4 w-4 accent-brand-600"
              />
              {r.label}
            </label>
          ))}
        </fieldset>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Anything else we should know? (optional)"
          className="w-full rounded-[10px] border border-hairline p-3 text-[14px] focus:border-brand-600 focus:outline-none"
        />
        {error && <p className="text-[14px] text-red-600">{error}</p>}
        <button
          type="button"
          onClick={send}
          disabled={sending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-charcoal text-[15px] font-semibold text-white hover:bg-black disabled:opacity-70"
        >
          {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Send report
        </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

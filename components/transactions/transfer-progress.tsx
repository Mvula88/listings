'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { postTransferUpdate } from '@/lib/actions/conveyancers'
import { TRANSFER_STAGES, stageLabel, type TransferUpdate } from '@/lib/transfer/stages'

const dateText = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

/**
 * The transfer steps with ticks for the ones reached, then every update the conveyancers posted
 * (newest first) with their notes. Shown to the buyer, the seller and the conveyancers.
 */
export function TransferTimeline({ updates }: { updates: TransferUpdate[] }) {
  // The first time each step was reached
  const reached = new Map<string, string>()
  for (const u of [...updates].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (!reached.has(u.stage)) reached.set(u.stage, u.created_at)
  }
  const newest = [...updates].sort((a, b) => b.created_at.localeCompare(a.created_at))

  return (
    <div className="space-y-5">
      <ol className="space-y-0">
        {TRANSFER_STAGES.map((s, i) => {
          const when = reached.get(s.key)
          const last = i === TRANSFER_STAGES.length - 1
          return (
            <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0">
              {!last && (
                <span
                  aria-hidden
                  className={`absolute left-[9px] top-5 h-[calc(100%-12px)] w-px ${when ? 'bg-brand-600' : 'bg-hairline'}`}
                />
              )}
              <span
                aria-hidden
                className={`relative mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border ${
                  when ? 'border-brand-600 bg-brand-600 text-white' : 'border-[#d6d6d6] bg-white'
                }`}
              >
                {when && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <div className="min-w-0">
                <p className={`text-[14px] ${when ? 'font-semibold text-charcoal' : 'text-graphite'}`}>
                  {s.label}
                  <span className="sr-only">{when ? ', done' : ', not yet'}</span>
                </p>
                <p className="text-[12px] text-graphite">{when ? dateText(when) : s.hint}</p>
              </div>
            </li>
          )
        })}
      </ol>

      {newest.length > 0 && (
        <div>
          <h3 className="mb-2 text-[14px] font-semibold text-charcoal">Updates from the conveyancers</h3>
          <ul className="divide-y divide-hairline rounded-[12px] border border-hairline">
            {newest.map((u) => (
              <li key={u.id} className="px-4 py-3">
                <p className="text-[14px] font-medium text-charcoal">{stageLabel(u.stage)}</p>
                {u.note && <p className="mt-0.5 whitespace-pre-line text-[14px] text-[#4a4a4a]">{u.note}</p>}
                <p className="mt-1 text-[12px] text-graphite">
                  {u.lawyer?.firm_name ? `${u.lawyer.firm_name} · ` : ''}
                  {dateText(u.created_at)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** Conveyancers: post the step the transfer has reached. Buyer and seller are notified. */
export function TransferUpdateForm({
  transactionId,
  updates,
  onPosted,
}: {
  transactionId: string
  updates: TransferUpdate[]
  onPosted?: () => void | Promise<void>
}) {
  const router = useRouter()
  const done = new Set(updates.map((u) => u.stage))
  // Suggest the first step not reached yet
  const next = TRANSFER_STAGES.find((s) => !done.has(s.key))?.key ?? TRANSFER_STAGES[0].key
  const [stage, setStage] = useState<string>(next)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    if (stage === 'registered' && !window.confirm('Mark the transfer as registered? This completes the deal.')) return
    setSaving(true)
    try {
      const result = await postTransferUpdate(transactionId, stage, note)
      if (!result.success) {
        toast.error(result.error)
        return
      }
      toast.success('Update posted. The buyer and seller have been told.')
      setNote('')
      await onPosted?.()
      router.refresh()
    } catch {
      toast.error('Could not save the update. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const field = 'w-full rounded-[10px] border border-hairline bg-white px-3 text-[14px] text-charcoal focus:outline-none focus:ring-2 focus:ring-brand-600/30'

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="transfer-stage" className="mb-1 block text-[13px] font-medium text-charcoal">Step reached</label>
        <select id="transfer-stage" value={stage} onChange={(e) => setStage(e.target.value)} className={`${field} h-10`}>
          {TRANSFER_STAGES.map((s) => (
            <option key={s.key} value={s.key}>
              {done.has(s.key) ? '✓ ' : ''}
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="transfer-note" className="mb-1 block text-[13px] font-medium text-charcoal">
          Note for the buyer and seller (optional)
        </label>
        <textarea
          id="transfer-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder={stage === 'registered' ? 'For example the deed of transfer number' : 'For example: waiting for the municipality, expected next week'}
          className={`${field} py-2`}
        />
      </div>
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700 disabled:opacity-70 sm:w-auto"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Post update
      </button>
    </div>
  )
}

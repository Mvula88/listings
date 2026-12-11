'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { resolveReport } from '@/lib/actions/reports'

/** Close a report with a short note. */
export function ReportResolve({ id }: { id: string }) {
  const router = useRouter()
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const close = async (outcome: 'actioned' | 'no_issue') => {
    setBusy(true)
    setError(null)
    const result = await resolveReport(id, outcome, notes)
    setBusy(false)
    if (!result.success) setError(result.error)
    else router.refresh()
  }

  return (
    <div className="space-y-2">
      <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What did you do? (optional)" />
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => close('actioned')} disabled={busy}>
          Action taken
        </Button>
        <Button size="sm" variant="outline" onClick={() => close('no_issue')} disabled={busy}>
          No problem found
        </Button>
      </div>
    </div>
  )
}

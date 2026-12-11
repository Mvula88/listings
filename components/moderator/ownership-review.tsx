'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, ExternalLink, FileText, Loader2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { decideOwnershipCheck } from '@/lib/actions/ownership'
import {
  actingAsOptions,
  ownershipDocOptions,
  reviewChecklist,
  statusLabel,
  type OwnershipCheck,
} from '@/lib/ownership/types'

const kindLabel: Record<string, string> = {
  id: 'ID or passport',
  ownership: 'Ownership document',
  authority: 'Authority letter',
}

/**
 * Proof of ownership on the moderator's review screen: the documents (short-lived links),
 * a checklist, and the decision. The documents are deleted on every decision.
 */
export function OwnershipReview({
  propertyId,
  check,
  links,
  photoUrls,
}: {
  propertyId: string
  check: OwnershipCheck | null
  links: { kind: string; name: string; url: string | null; isPdf: boolean }[]
  photoUrls: string[]
}) {
  const router = useRouter()
  const [ticks, setTicks] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!check || check.status === 'incomplete') {
    return (
      <p className="text-sm text-muted-foreground">
        The seller has not sent their proof of ownership yet. They see a reminder on their listings page.
      </p>
    )
  }

  if (check.status !== 'submitted') {
    return (
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-2 font-medium">
          {check.status === 'verified' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
          {statusLabel[check.status]}
        </p>
        {check.reviewer_notes && <p className="text-muted-foreground">Told the seller: {check.reviewer_notes}</p>}
        {check.reviewed_at && (
          <p className="text-muted-foreground">
            Decided {new Date(check.reviewed_at).toLocaleDateString()}. Documents deleted.
          </p>
        )}
      </div>
    )
  }

  const acting = actingAsOptions.find((o) => o.value === check.acting_as)
  const docType = ownershipDocOptions.find((o) => o.value === check.ownership_doc_type)
  const allTicked = reviewChecklist.every((c) => ticks[c.key])

  const decide = async (decision: 'verified' | 'needs_more' | 'rejected') => {
    setBusy(decision)
    setError(null)
    const result = await decideOwnershipCheck(propertyId, decision, notes, ticks)
    setBusy(null)
    if (!result.success) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  return (
    <div className="space-y-5 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt className="text-muted-foreground">Listing as</dt>
        <dd className="font-medium">{acting?.label ?? '—'}</dd>
        <dt className="text-muted-foreground">Name on document</dt>
        <dd className="font-medium">{check.name_on_documents ?? '—'}</dd>
        <dt className="text-muted-foreground">Document type</dt>
        <dd className="font-medium">{docType?.label ?? '—'}</dd>
        <dt className="text-muted-foreground">Sent</dt>
        <dd>{check.submitted_at ? new Date(check.submitted_at).toLocaleString() : '—'}</dd>
      </dl>

      <div className="space-y-2">
        <p className="font-medium">Documents (links work for 15 minutes; reload for new ones)</p>
        {links.map((l, i) => (
          <a
            key={i}
            href={l.url ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-md border p-2.5 hover:bg-muted/50"
          >
            {l.isPdf || !l.url ? (
              <FileText className="h-8 w-8 shrink-0 text-muted-foreground" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{kindLabel[l.kind] ?? l.kind}</span>
              <span className="block truncate text-xs text-muted-foreground">{l.name}</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
          </a>
        ))}
      </div>

      {photoUrls.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-medium">Check the photos aren&apos;t copied</p>
          <div className="flex flex-wrap gap-2">
            {photoUrls.slice(0, 6).map((url, i) => (
              <a
                key={url}
                href={`https://lens.google.com/uploadbyurl?url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs hover:bg-muted/50"
              >
                Google Lens, photo {i + 1} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      )}

      <fieldset className="space-y-2">
        <legend className="mb-1 font-medium">Before verifying, confirm</legend>
        {reviewChecklist.map((c) => (
          <label key={c.key} className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={Boolean(ticks[c.key])}
              onChange={(e) => setTicks({ ...ticks, [c.key]: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-green-600"
            />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="ownership-notes" className="font-medium">
          Message to the seller (needed when asking for more or rejecting)
        </label>
        <Textarea
          id="ownership-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. The name on the municipal account is different from your ID. Please upload the title deed or a letter from the owner."
        />
      </div>

      {error && <p className="rounded-md border border-red-200 bg-red-50 p-2.5 text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => decide('verified')} disabled={!allTicked || busy !== null} className="bg-green-600 hover:bg-green-700">
          {busy === 'verified' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
          Verify owner
        </Button>
        <Button variant="outline" onClick={() => decide('needs_more')} disabled={busy !== null}>
          {busy === 'needs_more' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Ask for more
        </Button>
        <Button variant="destructive" onClick={() => decide('rejected')} disabled={busy !== null}>
          {busy === 'rejected' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Reject
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Every decision deletes the documents and emails the seller.</p>
    </div>
  )
}

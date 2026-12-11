'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { OwnershipFields, emptyOwnership, ownershipProblem } from '@/components/ownership/ownership-fields'
import { sendOwnershipProof } from '@/lib/ownership/send'

/** Upload (or upload again) the proof of ownership for an existing listing. */
export function OwnershipResubmit({ propertyId, sellerName }: { propertyId: string; sellerName: string }) {
  const router = useRouter()
  const [value, setValue] = useState(() => emptyOwnership(sellerName))
  const [sending, setSending] = useState(false)

  const send = async () => {
    const missing = ownershipProblem(value)
    if (missing) {
      toast.error(missing)
      return
    }
    setSending(true)
    const result = await sendOwnershipProof(propertyId, value)
    setSending(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success('Documents sent. We will let you know once they are checked.')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <OwnershipFields value={value} onChange={setValue} disabled={sending} />
      <button
        type="button"
        onClick={send}
        disabled={sending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-600 text-[15px] font-semibold text-white hover:bg-brand-700 disabled:opacity-70 sm:w-auto sm:px-8"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {sending ? 'Sending documents...' : 'Send for checking'}
      </button>
    </div>
  )
}

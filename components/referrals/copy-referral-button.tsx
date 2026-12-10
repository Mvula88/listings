'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check } from 'lucide-react'

interface CopyReferralButtonProps {
  referralLink: string
}

export function CopyReferralButton({ referralLink }: CopyReferralButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      onClick={handleCopy}
      variant="outline"
      className={copied
        ? "h-10 rounded-[10px] border-brand-600 bg-mint font-semibold text-brand-700 shadow-none hover:bg-mint"
        : "h-10 rounded-[10px] border-hairline bg-white font-medium text-charcoal shadow-none hover:bg-[#f4f4f4]"}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 mr-2" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 mr-2" />
          Copy
        </>
      )}
    </Button>
  )
}

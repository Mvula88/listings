import Image from 'next/image'
import { BadgeCheck } from 'lucide-react'

interface SellerInfoProps {
  seller: { full_name?: string | null; avatar_url?: string | null; created_at?: string | null } | null
  /** The owner's ID and proof of ownership were checked */
  verified?: boolean
}

/** "Listed by Maria" row: first name only, when they joined, and the verified-owner tick. */
export function SellerInfo({ seller, verified = false }: SellerInfoProps) {
  if (!seller) return null
  const firstName = seller.full_name?.trim().split(/\s+/)[0] || 'the owner'
  const initial = firstName.charAt(0).toUpperCase()
  const joined = seller.created_at
    ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(seller.created_at))
    : null

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-charcoal">
        {seller.avatar_url ? (
          <Image src={seller.avatar_url} alt="" fill sizes="48px" className="object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[18px] font-semibold text-white">{initial}</span>
        )}
        {verified && (
          <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-white p-px">
            <BadgeCheck className="h-5 w-5 text-brand-600" aria-hidden />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[16px] font-semibold text-charcoal">Listed by {firstName}</p>
        <p className="text-[14px] text-graphite">
          {verified ? 'Verified owner' : 'Private seller'}
          {joined ? ` · on Propzuri since ${joined}` : ''}
        </p>
      </div>
    </div>
  )
}

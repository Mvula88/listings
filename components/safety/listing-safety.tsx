import { BadgeCheck, ShieldAlert } from 'lucide-react'
import { ReportButton } from '@/components/safety/report-button'

/**
 * Trust and safety box on a listing: the verified-owner check, the one rule that keeps
 * buyers' money safe, and a way to report the listing.
 */
export function ListingSafety({
  propertyId,
  ownerVerified,
  signedIn,
  isOwner,
}: {
  propertyId: string
  ownerVerified: boolean
  signedIn: boolean
  isOwner: boolean
}) {
  return (
    <section aria-label="Safety" className="rounded-[14px] border border-hairline bg-white p-5">
      {ownerVerified && (
        <div className="mb-4 flex gap-3 border-b border-hairline pb-4">
          <BadgeCheck className="h-6 w-6 shrink-0 text-brand-600" aria-hidden />
          <div>
            <p className="text-[15px] font-semibold text-charcoal">Verified owner</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-graphite">
              We checked the seller&apos;s ID and proof that they own this property, or may sell it for the owner.
            </p>
          </div>
        </div>
      )}
      <div className="flex gap-3">
        <ShieldAlert className="h-6 w-6 shrink-0 text-charcoal" aria-hidden />
        <div>
          <p className="text-[15px] font-semibold text-charcoal">Never pay the seller directly</p>
          <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-graphite">
            <li>Money for a property only goes into the conveyancer&apos;s trust account, after you sign a deed of sale.</li>
            <li>Confirm the account number by phoning the law firm. Never trust bank details sent by email or message.</li>
            <li>No deposit to &ldquo;hold&rdquo; or view a property. Propzuri never asks you to pay.</li>
          </ul>
          {!isOwner && (
            <div className="mt-3">
              <ReportButton target="property" targetId={propertyId} signedIn={signedIn} loginNext={`/properties/${propertyId}`} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

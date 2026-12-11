import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Toaster } from 'sonner'
import { CheckCircle2, Clock, AlertCircle, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { statusLabel, type OwnershipStatus } from '@/lib/ownership/types'
import { OwnershipResubmit } from '@/components/ownership/ownership-resubmit'

export default async function OwnershipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(`/login?next=/properties/${id}/ownership`)

  const [{ data: property }, { data: check }, { data: profile }] = await Promise.all([
    supabase.from('properties').select('id, title, seller_id').eq('id', id).maybeSingle(),
    (supabase.from('ownership_checks') as any)
      .select('status, reviewer_notes, acting_as, name_on_documents, submitted_at, reviewed_at')
      .eq('property_id', id)
      .maybeSingle(),
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
  ])
  const p = property as { id: string; title: string; seller_id: string } | null
  if (!p) notFound()
  if (p.seller_id !== user.id) redirect('/properties')

  const status: OwnershipStatus = check?.status ?? 'incomplete'
  const canSend = status === 'incomplete' || status === 'needs_more' || status === 'rejected'

  return (
    <div className="max-w-3xl">
      <Toaster position="top-center" />
      <Link href="/properties" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-graphite hover:text-charcoal">
        <ArrowLeft className="h-4 w-4" aria-hidden /> My listings
      </Link>

      <header className="mt-4 mb-6">
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Proof of ownership</h1>
        <p className="mt-1 text-[15px] text-graphite">{p.title}</p>
      </header>

      {status === 'verified' && (
        <Notice tone="good" icon={<CheckCircle2 className="h-5 w-5" />} title={statusLabel.verified}>
          We confirmed you may sell this property, and your documents have been deleted. Buyers see a &ldquo;Verified
          owner&rdquo; badge on your listing.
        </Notice>
      )}
      {status === 'submitted' && (
        <Notice tone="wait" icon={<Clock className="h-5 w-5" />} title="We are checking your documents">
          Our team checks your ID and ownership document together with the listing. We will let you know by email as soon
          as it is done.
        </Notice>
      )}
      {(status === 'needs_more' || status === 'rejected') && (
        <Notice tone="warn" icon={<AlertCircle className="h-5 w-5" />} title={statusLabel[status]}>
          {check?.reviewer_notes || 'Please upload your documents again.'}{' '}
          {status === 'needs_more'
            ? 'Your earlier documents were deleted, so please upload everything again below.'
            : 'If you think this is a mistake, upload the right documents below or contact us.'}
        </Notice>
      )}
      {status === 'incomplete' && (
        <Notice tone="warn" icon={<AlertCircle className="h-5 w-5" />} title="Your listing can't go live yet">
          Every listing on Propzuri needs proof of ownership. Upload your ID and one ownership document below.
        </Notice>
      )}

      {canSend && (
        <div className="mt-6 rounded-[14px] border border-hairline p-5 md:p-6">
          <OwnershipResubmit propertyId={p.id} sellerName={check?.name_on_documents || (profile as any)?.full_name || ''} />
        </div>
      )}
    </div>
  )
}

function Notice({
  tone,
  icon,
  title,
  children,
}: {
  tone: 'good' | 'wait' | 'warn'
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  const styles = {
    good: 'border-brand-600/30 bg-mint text-brand-700',
    wait: 'border-hairline bg-[#f7f7f7] text-charcoal',
    warn: 'border-amber-300 bg-amber-50 text-amber-800',
  }[tone]
  return (
    <div className={`flex gap-3 rounded-[14px] border p-4 ${styles}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-[15px] font-semibold">{title}</p>
        <p className="mt-1 text-[14px] leading-relaxed text-charcoal">{children}</p>
      </div>
    </div>
  )
}

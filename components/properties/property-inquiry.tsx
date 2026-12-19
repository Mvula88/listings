'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MessageSquare, CheckCircle, ArrowRight, Loader2 } from 'lucide-react'
import { formatPrice } from '@/lib/utils/format'
import { getPlatformFee } from '@/lib/utils/savings-calculator'
import { startConversation } from '@/lib/actions/messages'
import { toast } from 'sonner'
import type { Property, Inquiry } from '@/lib/types'
import type { User } from '@supabase/supabase-js'
import { contactDetailsError } from '@/lib/safety/contact-details'
import { ContactBlockedNotice } from '@/components/safety/contact-blocked-notice'

interface PropertyInquiryProps {
  property: Property
  user: User | null
  existingInquiry: Inquiry | null
  /** Free launch period: no platform fee is charged */
  freeLaunch?: boolean
  /** Viewing and offer buttons, shown under "Send message" */
  extraActions?: ReactNode
}

export function PropertyInquiry({ property, user, existingInquiry, freeLaunch = false, extraActions }: PropertyInquiryProps) {
  const [message, setMessage] = useState('')
  // A refused phone number or email: shown by the text box, not as a pop-up
  const [blocked, setBlocked] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showProceedModal, setShowProceedModal] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const isOwner = user?.id === property.seller_id
  const currency = (property as any).currency || property.country?.currency || 'NAD'
  const platformFee = freeLaunch ? 0 : getPlatformFee(property.price)

  async function handleInquiry() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/properties/${property.id}`)}`)
      return
    }

    setLoading(true)
    try {
      // Create inquiry
      const { data: inquiry, error } = await (supabase
        .from('inquiries') as any)
        .insert([{
          property_id: property.id,
          buyer_id: user.id,
          seller_id: property.seller_id,
          message,
          status: 'new'
        }])
        .select()
        .single()

      if (error) throw error

      // Start conversation and send initial message (this triggers notifications)
      const result = await startConversation(
        property.seller_id,
        property.id,
        inquiry.id,
        message // Send the inquiry message as the first message
      )

      if (!result.success) {
        console.error('Failed to start conversation:', result.error)
        const refused = contactDetailsError(result.error)
        if (refused) {
          setBlocked(refused)
          return
        }
      }

      // The seller is notified (bell + email) by the first message that
      // startConversation sends above

      setSuccess(true)
      setMessage('')
    } catch (error) {
      console.error('Error sending inquiry:', error)
      const refused = contactDetailsError(error as { message?: string })
      if (refused) setBlocked(refused)
      else toast.error('Your message could not be sent. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleProceedToTransaction() {
    if (!user || !existingInquiry) return

    setLoading(true)
    try {
      // Create transaction
      const { data: transaction, error } = await (supabase
        .from('transactions') as any)
        .insert([{
          inquiry_id: existingInquiry.id,
          property_id: property.id,
          buyer_id: user.id,
          seller_id: property.seller_id,
          agreed_price: property.price,
          status: 'initiated'
        }])
        .select()
        .single()

      if (error) throw error

      // Update inquiry status
      await (supabase
        .from('inquiries') as any)
        .update({ status: 'proceeded_to_transaction' })
        .eq('id', existingInquiry.id)

      // Navigate to transaction
      router.push(`/transactions/${transaction.id}/select-lawyers`)
    } catch (error) {
      console.error('Error creating transaction:', error)
    } finally {
      setLoading(false)
    }
  }

  const card = 'rounded-[14px] border border-hairline bg-white p-5 md:p-6 md:shadow-[0_6px_16px_rgba(0,0,0,0.12)]'
  const primaryBtn =
    'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-4 text-[16px] font-semibold text-white hover:bg-brand-700 disabled:opacity-60'
  const secondaryBtn =
    'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-charcoal bg-white px-4 text-[16px] font-semibold text-charcoal hover:bg-[#f7f7f7]'
  const priceBlock = (
    <div>
      <p className="text-[26px] font-bold tracking-[-0.02em] text-charcoal tabular-nums">
        {formatPrice(property.price, currency)}
      </p>
      <p className="text-[14px] text-graphite">Asking price · sold by the owner, no commission</p>
    </div>
  )

  if (isOwner) {
    return (
      <div className={card}>
        {priceBlock}
        <p className="mt-4 text-[15px] text-graphite">This is your listing.</p>
        <button type="button" className={`${primaryBtn} mt-4`} onClick={() => router.push('/properties')}>
          Manage your listings
        </button>
      </div>
    )
  }

  if (existingInquiry) {
    return (
      <div className={card}>
        {priceBlock}
        <div className="mt-5 flex gap-3 rounded-[10px] bg-mint p-4">
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
          <p className="text-[14px] leading-relaxed text-charcoal">
            You&apos;ve messaged the seller about this property. Their reply will be in your messages.
          </p>
        </div>
        <div className="mt-4 space-y-3">
          <button type="button" className={primaryBtn} onClick={() => router.push('/messages')}>
            <MessageSquare className="h-4 w-4" aria-hidden />
            Open messages
          </button>
          {extraActions}

          {existingInquiry.status === 'responded' && (
            <Dialog open={showProceedModal} onOpenChange={setShowProceedModal}>
              <DialogTrigger asChild>
                <button type="button" className={secondaryBtn}>
                  Go ahead with the purchase
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Go ahead with the purchase</DialogTitle>
                  <DialogDescription>
                    You and the seller each choose a conveyancer, who handles the paperwork and the money.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-charcoal">
                    <li>You each choose a conveyancer.</li>
                    <li>The conveyancers draw up the deed of sale and transfer.</li>
                    <li>You pay only into the conveyancer&apos;s trust account. Confirm it by phoning the law firm.</li>
                    <li>{freeLaunch ? 'Propzuri charges no fee during our launch.' : 'The Propzuri fee is paid at transfer, through the conveyancer.'}</li>
                  </ol>
                  <div className="space-y-2 rounded-[10px] bg-[#f7f7f7] p-4 text-[14px]">
                    <div className="flex justify-between">
                      <span className="text-graphite">Asking price</span>
                      <span className="font-semibold tabular-nums">{formatPrice(property.price, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-graphite">Propzuri fee</span>
                      <span className="font-semibold tabular-nums">
                        {freeLaunch ? 'Free' : formatPrice(platformFee, currency)}
                      </span>
                    </div>
                    <p className="border-t border-hairline pt-2 text-[13px] text-graphite">
                      Conveyancing fees and transfer costs are the same as in any property sale.
                    </p>
                  </div>
                  <button type="button" onClick={handleProceedToTransaction} className={primaryBtn} disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Choose a conveyancer
                  </button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className={card}>
        {priceBlock}
        <div className="mt-5 flex gap-3 rounded-[10px] bg-mint p-4">
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
          <p className="text-[14px] leading-relaxed text-charcoal">
            Message sent. We&apos;ve let the seller know, and their reply will be in your messages.
          </p>
        </div>
        <button type="button" className={`${primaryBtn} mt-4`} onClick={() => router.push('/messages')}>
          Open messages
        </button>
        {extraActions}
      </div>
    )
  }

  return (
    <div className={card}>
      {priceBlock}

      <div className="mt-5">
        <label htmlFor="message" className="text-[14px] font-semibold text-charcoal">
          Message the seller
        </label>
        <textarea
          id="message"
          placeholder="Hi, is this property still available? When could I view it?"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value)
            setBlocked(null)
          }}
          rows={4}
          maxLength={2000}
          className="mt-2 w-full resize-y rounded-[10px] border border-[#b0b0b0] px-3.5 py-3 text-[15px] text-charcoal placeholder:text-[#8a8a8a] focus:border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal"
        />
        <ContactBlockedNotice message={blocked} className="mt-2" />
      </div>

      <button
        type="button"
        className={`${primaryBtn} mt-3`}
        onClick={handleInquiry}
        disabled={loading || (Boolean(user) && !message.trim())}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {user ? 'Send message' : 'Log in to message the seller'}
      </button>

      {extraActions}

      <p className="mt-4 text-center text-[13px] leading-relaxed text-graphite">
        {freeLaunch
          ? 'Free for buyers and sellers. You only pay your own conveyancer, as in any sale.'
          : `Propzuri fee ${formatPrice(platformFee, currency)}, paid at transfer. No commission.`}
      </p>
    </div>
  )
}

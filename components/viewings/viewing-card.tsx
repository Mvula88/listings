'use client'

import { viewingDay, viewingDateProblem, isViewingTime, VIEWING_MAX_DAYS_AHEAD } from '@/lib/viewings/dates'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Building,
  CheckCircle,
  XCircle,
  Loader2,
  Banknote,
  Phone,
  MessageSquare,
} from 'lucide-react'
import {
  confirmViewing,
  openViewingConversation,
  cancelViewing,
  completeViewing,
  markViewingNoShow,
} from '@/lib/actions/viewings'
import { toast } from 'sonner'
import { formatPrice } from '@/lib/utils/format'
import { ContactBlockedNotice } from '@/components/safety/contact-blocked-notice'
import { contactDetailsError } from '@/lib/safety/contact-details'

interface ViewingCardProps {
  viewing: any
  role: 'buyer' | 'seller'
}

export function ViewingCard({ viewing, role }: ViewingCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [confirmedDate, setConfirmedDate] = useState(viewing.requested_date)
  const [confirmedTime, setConfirmedTime] = useState('10:00')
  const [response, setResponse] = useState('')
  const [cancelReason, setCancelReason] = useState('')
  // A refused phone number or email: shown by the text box, not as a pop-up
  const [blocked, setBlocked] = useState<string | null>(null)

  const property = viewing.property
  const otherParty = role === 'buyer' ? viewing.seller : viewing.buyer
  const primaryImage = property?.property_images?.sort((a: any, b: any) => a.order_index - b.order_index)[0]

  const getStatusBadge = () => {
    switch (viewing.status) {
      case 'pending':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-amber-50 text-amber-800">Pending</span>
      case 'confirmed':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-brand-600 text-white">Confirmed</span>
      case 'completed':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-mint text-brand-700">Completed</span>
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-red-50 text-red-700">Cancelled</span>
      case 'no_show':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-red-50 text-red-700">No show</span>
      default:
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium bg-[#f2f2f2] text-charcoal">{viewing.status}</span>
    }
  }

  const getFinancingBadge = () => {
    switch (viewing.financing_status) {
      case 'cash':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium border border-hairline text-charcoal"><Banknote className="h-3 w-3" aria-hidden /> Cash buyer</span>
      case 'pre_approved':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium border border-brand-200 text-brand-700">Pre-approved</span>
      case 'financing_in_progress':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium border border-amber-200 text-amber-800">Financing in progress</span>
      case 'exploring':
        return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium border border-hairline text-charcoal">Exploring options</span>
      default:
        return null
    }
  }

  const [openingChat, setOpeningChat] = useState(false)
  const handleOpenChat = async () => {
    setOpeningChat(true)
    const result = await openViewingConversation(viewing.id)
    if (result.success && result.conversationId) {
      router.push(`/messages?conversation=${result.conversationId}`)
    } else {
      toast.error(result.error || 'Could not open the chat')
      setOpeningChat(false)
    }
  }

  const handleConfirm = async () => {
    const dateProblem = viewingDateProblem(confirmedDate)
    if (dateProblem) {
      toast.error(dateProblem)
      return
    }
    if (!isViewingTime(confirmedTime)) {
      toast.error('Choose a time for the viewing')
      return
    }
    setLoading(true)
    const result = await confirmViewing(viewing.id, confirmedDate, confirmedTime, response)
    if (result.success) {
      toast.success('Viewing confirmed!')
      setShowConfirmDialog(false)
      router.refresh()
    } else {
      const refused = contactDetailsError(result.error)
      if (refused) setBlocked(refused)
      else toast.error(result.error || 'Failed to confirm viewing')
    }
    setLoading(false)
  }

  const handleCancel = async () => {
    setLoading(true)
    const result = await cancelViewing(viewing.id, cancelReason)
    if (result.success) {
      toast.success('Viewing cancelled')
      setShowCancelDialog(false)
      router.refresh()
    } else {
      const refused = contactDetailsError(result.error)
      if (refused) setBlocked(refused)
      else toast.error(result.error || 'Failed to cancel viewing')
    }
    setLoading(false)
  }

  const handleComplete = async () => {
    setLoading(true)
    const result = await completeViewing(viewing.id)
    if (result.success) {
      toast.success('Viewing marked as completed')
      router.refresh()
    } else {
      toast.error(result.error || 'Failed to complete viewing')
    }
    setLoading(false)
  }

  const handleNoShow = async () => {
    setLoading(true)
    const result = await markViewingNoShow(viewing.id)
    if (result.success) {
      toast.success('Viewing marked as no-show')
      router.refresh()
    } else {
      toast.error(result.error || 'Failed to update viewing')
    }
    setLoading(false)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-ZA', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatTimeSlot = (slot: string) => {
    switch (slot) {
      case 'morning':
        return '8:00 AM - 12:00 PM'
      case 'afternoon':
        return '12:00 PM - 5:00 PM'
      case 'evening':
        return '5:00 PM - 7:00 PM'
      default:
        return slot
    }
  }

  return (
    <>
      <Card className="overflow-hidden rounded-[14px] border-hairline shadow-none">
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row">
            {/* Property Image */}
            <div className="relative w-full md:w-48 h-44 md:h-auto bg-photo-empty shrink-0">
              {primaryImage?.url ? (
                <Image
                  src={primaryImage.url}
                  alt={property?.title || 'Property'}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Building className="h-10 w-10 text-graphite" aria-hidden />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 p-4 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/properties/${property?.id}`}
                    className="text-[17px] font-semibold text-charcoal hover:underline line-clamp-1"
                  >
                    {property?.title}
                  </Link>
                  <div className="flex items-center gap-1 text-sm text-graphite mt-1">
                    <MapPin className="h-3 w-3" />
                    {property?.city}, {property?.province}
                  </div>
                  <p className="mt-1 text-[16px] font-bold text-charcoal tabular-nums">
                    {formatPrice(property?.price, property?.country?.currency_symbol)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {getStatusBadge()}
                  {getFinancingBadge()}
                </div>
              </div>

              {/* Viewing Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-graphite">
                    {viewing.status === 'confirmed' ? 'Confirmed date' : 'Requested date'}
                  </p>
                  <p className="font-medium flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-brand-600" aria-hidden />
                    {formatDate(viewing.confirmed_date || viewing.requested_date)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-graphite">
                    {viewing.status === 'confirmed' ? 'Time' : 'Preferred time'}
                  </p>
                  <p className="font-medium flex items-center gap-1">
                    <Clock className="h-4 w-4 text-brand-600" aria-hidden />
                    {viewing.confirmed_time || formatTimeSlot(viewing.requested_time_slot)}
                  </p>
                </div>
              </div>

              {/* Other Party Info */}
              <div className="flex items-center gap-3 rounded-[12px] bg-[#fafafa] p-3">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-mint flex items-center justify-center">
                  {otherParty?.avatar_url ? (
                    <Image
                      src={otherParty.avatar_url}
                      alt={otherParty.full_name}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  ) : (
                    <User className="h-5 w-5 text-brand-600" aria-hidden />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-charcoal">{otherParty?.full_name}</p>
                  <p className="text-sm text-graphite">
                    {role === 'buyer' ? 'Property owner' : 'Interested buyer'}
                  </p>
                </div>
                {viewing.status === 'confirmed' && (
                  <div className="flex gap-2">
                    {otherParty?.phone && (
                      <Button size="icon" variant="outline" asChild className="h-11 w-11 rounded-full border-hairline">
                        <a href={`tel:${otherParty.phone}`} aria-label={`Call ${otherParty.full_name}`}>
                          <Phone className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={handleOpenChat}
                      disabled={openingChat}
                      aria-label={`Message ${otherParty?.full_name || (role === 'buyer' ? 'the seller' : 'the buyer')} on Propzuri`}
                      title="Message on Propzuri"
                      className="h-11 w-11 rounded-full border-hairline"
                    >
                      {openingChat ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
                    </Button>
                  </div>
                )}
              </div>

              {/* Message */}
              {viewing.buyer_message && (
                <div className="text-sm">
                  <p className="text-graphite mb-1">Message:</p>
                  <p className="italic">"{viewing.buyer_message}"</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-3 border-t border-hairline">
                {role === 'seller' && viewing.status === 'pending' && (
                  <>
                    <Button onClick={() => setShowConfirmDialog(true)} disabled={loading} className="h-10 rounded-[10px] font-semibold">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm
                    </Button>
                    <Button variant="outline" onClick={() => setShowCancelDialog(true)} disabled={loading} className="h-10 rounded-[10px] border-hairline">
                      <XCircle className="h-4 w-4 mr-2" />
                      Decline
                    </Button>
                  </>
                )}

                {role === 'seller' && viewing.status === 'confirmed' && (
                  <>
                    <Button onClick={handleComplete} disabled={loading} className="h-10 rounded-[10px] font-semibold">
                      {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                      Mark as done
                    </Button>
                    <Button variant="outline" onClick={handleNoShow} disabled={loading} className="h-10 rounded-[10px] border-hairline">
                      No show
                    </Button>
                    <Button variant="ghost" onClick={() => setShowCancelDialog(true)} disabled={loading} className="h-10 rounded-[10px]">
                      Cancel
                    </Button>
                  </>
                )}

                {role === 'buyer' && (viewing.status === 'pending' || viewing.status === 'confirmed') && (
                  <Button variant="outline" onClick={() => setShowCancelDialog(true)} disabled={loading} className="h-10 rounded-[10px] border-hairline">
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel viewing
                  </Button>
                )}

                <Button variant="ghost" asChild className="h-10 rounded-[10px]">
                  <Link href={`/properties/${property?.id}`}>View property</Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm viewing</DialogTitle>
            <DialogDescription>
              Confirm the viewing date and time for this property
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="date">Confirmed Date</Label>
              <Input
                id="date"
                type="date"
                min={viewingDay()}
                max={viewingDay(VIEWING_MAX_DAYS_AHEAD)}
                value={confirmedDate}
                onChange={(e) => setConfirmedDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Confirmed Time</Label>
              <Input
                id="time"
                type="time"
                value={confirmedTime}
                onChange={(e) => setConfirmedTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="response">Message to Buyer (Optional)</Label>
              <Textarea
                id="response"
                value={response}
                onChange={(e) => {
                  setResponse(e.target.value)
                  setBlocked(null)
                }}
                placeholder="Any additional information..."
              />
              <ContactBlockedNotice message={blocked} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm viewing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel viewing</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this viewing?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="reason">Reason (Optional)</Label>
            <Textarea
              id="reason"
              value={cancelReason}
              onChange={(e) => {
                setCancelReason(e.target.value)
                setBlocked(null)
              }}
              placeholder="Let them know why..."
              className="mt-2"
            />
            <ContactBlockedNotice message={blocked} className="mt-2" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep Viewing
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Cancel viewing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

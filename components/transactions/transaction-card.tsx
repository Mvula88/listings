'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import {
  Building,
  MapPin,
  User,
  ArrowRight,
  Clock,
  CheckCircle,
  FileText,
  Users,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils/format'
import { formatDistanceToNow } from 'date-fns'

interface TransactionCardProps {
  transaction: any
  userRole: 'buyer' | 'seller'
}

export function TransactionCard({ transaction, userRole }: TransactionCardProps) {
  const property = transaction.property
  const otherParty = userRole === 'buyer' ? transaction.seller : transaction.buyer
  const primaryImage = property?.property_images?.sort((a: any, b: any) => a.order_index - b.order_index)[0]

  const getStatusBadge = () => {
    switch (transaction.status) {
      case 'initiated':
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-[#f2f2f2] text-charcoal">Started</span>
      case 'lawyers_selected':
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-mint text-brand-700">Lawyers selected</span>
      case 'in_progress':
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-mint text-brand-700">In progress</span>
      case 'pending_payment':
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-amber-50 text-amber-800">Payment due</span>
      case 'completed':
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-brand-600 text-white">Completed</span>
      default:
        return <span className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium bg-[#f2f2f2] text-charcoal">{transaction.status}</span>
    }
  }

  const getStatusProgress = () => {
    switch (transaction.status) {
      case 'initiated':
        return 20
      case 'lawyers_selected':
        return 40
      case 'in_progress':
        return 60
      case 'pending_payment':
        return 80
      case 'completed':
        return 100
      default:
        return 0
    }
  }

  return (
    <Card className="overflow-hidden rounded-[14px] border-hairline shadow-none">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Property Image */}
          <div className="relative w-full md:w-48 h-48 md:h-auto bg-photo-empty shrink-0">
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
                <h3 className="text-[17px] font-semibold text-charcoal line-clamp-1">
                  {property?.title}
                </h3>
                <div className="flex items-center gap-1 text-sm text-graphite mt-1">
                  <MapPin className="h-3 w-3" />
                  {property?.city}, {property?.province}
                </div>
              </div>
              {getStatusBadge()}
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-graphite">
                <span>Progress</span>
                <span>{getStatusProgress()}%</span>
              </div>
              <div className="h-2 bg-hairline rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-600"
                  style={{ width: `${getStatusProgress()}%` }}
                />
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-graphite">Agreed Price</p>
                <p className="font-bold text-charcoal tabular-nums">
                  {formatPrice(transaction.agreed_price, property?.country?.currency_symbol)}
                </p>
              </div>
              <div>
                <p className="text-graphite">
                  {userRole === 'buyer' ? 'Seller' : 'Buyer'}
                </p>
                <p className="font-medium flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {otherParty?.full_name}
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div className="flex items-center gap-4 text-xs text-graphite">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Started {formatDistanceToNow(new Date(transaction.created_at), { addSuffix: true })}
              </span>
              {transaction.completed_at && (
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-brand-600" aria-hidden />
                  Completed {formatDistanceToNow(new Date(transaction.completed_at), { addSuffix: true })}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-hairline">
              <div className="flex items-center gap-3 text-sm text-graphite">
                <span className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  Documents
                </span>
                {transaction.lawyer_buyer_id && transaction.lawyer_seller_id && (
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    Lawyers assigned
                  </span>
                )}
              </div>
              <Link
                href={`/transactions/${transaction.id}`}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white hover:bg-brand-700"
              >
                View details
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

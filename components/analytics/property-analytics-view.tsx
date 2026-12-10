'use client'

// Property Analytics View Component
// Displays analytics for a property, in the homepage/dashboard style

import { Eye, Heart, MessageSquare, TrendingUp, Clock, Users, Target, type LucideIcon } from 'lucide-react'
import type { PropertyViewsAnalytics } from '@/lib/types'
import { formatPrice } from '@/lib/utils/format'
import Link from 'next/link'

interface PropertyAnalyticsViewProps {
  property: any
  analytics30Days: PropertyViewsAnalytics | null
  analytics7Days: PropertyViewsAnalytics | null
  conversionRates: {
    viewToInquiry: number
    viewToSave: number
    saveToInquiry: number
  }
}

const panel = 'rounded-[14px] border border-hairline bg-white p-5'
const sectionTitle = 'mb-4 text-[17px] font-semibold text-charcoal'

export function PropertyAnalyticsView({
  property,
  analytics30Days,
  analytics7Days,
  conversionRates,
}: PropertyAnalyticsViewProps) {
  const daysOnMarket = Math.floor(
    (Date.now() - new Date(property.created_at).getTime()) / (1000 * 60 * 60 * 24)
  )

  const metrics: { icon: LucideIcon; label: string; value: number; tag: string; note: string }[] = [
    {
      icon: Eye,
      label: 'Total views',
      value: analytics30Days?.total_views || property.view_count || 0,
      tag: '30 days',
      note: `+${analytics7Days?.total_views || 0} this week`,
    },
    {
      icon: Users,
      label: 'Unique visitors',
      value: analytics30Days?.unique_visitors || 0,
      tag: '30 days',
      note: `+${analytics7Days?.unique_visitors || 0} this week`,
    },
    {
      icon: MessageSquare,
      label: 'Enquiries',
      value: property.inquiry_count || 0,
      tag: `${conversionRates.viewToInquiry.toFixed(1)}% of views`,
      note: property.inquiry_count > 0 ? 'Reply quickly to keep buyers interested' : 'No enquiries yet',
    },
    {
      icon: Heart,
      label: 'Saved by buyers',
      value: property.save_count || 0,
      tag: `${conversionRates.viewToSave.toFixed(1)}% of views`,
      note: property.save_count > 0 ? 'Buyers keeping an eye on it' : 'No saves yet',
    },
  ]

  const engagement: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Clock, label: 'Average time on the listing', value: `${analytics30Days?.average_duration || 0}s` },
    { icon: Target, label: 'Views that became enquiries', value: `${conversionRates.viewToInquiry}%` },
    { icon: Heart, label: 'Views that became saves', value: `${conversionRates.viewToSave}%` },
    { icon: MessageSquare, label: 'Saves that became enquiries', value: `${conversionRates.saveToInquiry}%` },
    { icon: TrendingUp, label: 'Days listed', value: `${daysOnMarket} days` },
  ]

  const tips: { title: string; text: string }[] = []
  if (conversionRates.viewToInquiry < 2) {
    tips.push({
      title: `Few enquiries (${conversionRates.viewToInquiry}% of views)`,
      text: 'Bright photos of every room, a clear description and a realistic price usually bring more enquiries.',
    })
  }
  if (daysOnMarket > 60) {
    tips.push({
      title: `Listed for ${daysOnMarket} days`,
      text: 'Consider refreshing the listing with new photos or reviewing the price.',
    })
  }
  if ((analytics30Days?.total_views || 0) < 50 && daysOnMarket > 14) {
    tips.push({
      title: `Few views (${analytics30Days?.total_views || 0} in 30 days)`,
      text: 'Share the link to your listing on WhatsApp and Facebook to reach more buyers.',
    })
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-graphite">Listing statistics</p>
          <h1 className="mt-1 truncate text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">
            {property.title}
          </h1>
          <p className="mt-1 text-[15px] text-graphite">
            {formatPrice(property.price, property.currency)} · {[property.city, property.province].filter(Boolean).join(', ')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
            <span
              className={
                property.status === 'active'
                  ? 'rounded-full bg-brand-600 px-2 py-0.5 font-semibold capitalize text-white'
                  : 'rounded-full border border-hairline px-2 py-0.5 capitalize text-graphite'
              }
            >
              {String(property.status || '').replace(/_/g, ' ')}
            </span>
            {property.featured && <span className="rounded-full bg-mint px-2 py-0.5 font-medium text-brand-700">Featured</span>}
            {property.is_premium && <span className="rounded-full bg-mint px-2 py-0.5 font-medium text-brand-700">Premium</span>}
            {property.is_verified && <span className="rounded-full bg-mint px-2 py-0.5 font-medium text-brand-700">Verified</span>}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={`/properties/${property.id}`}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4] sm:flex-none"
          >
            View listing
          </Link>
          <Link
            href={`/properties/${property.id}/edit`}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-700 sm:flex-none"
          >
            Edit listing
          </Link>
        </div>
      </header>

      {/* Key numbers */}
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {metrics.map(({ icon: Icon, label, value, tag, note }) => (
          <div key={label} className="rounded-[14px] border border-hairline bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint">
                <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="truncate text-[12px] text-graphite">{tag}</span>
            </div>
            <p className="mt-3 text-[26px] font-bold leading-none text-charcoal tabular-nums">{value}</p>
            <p className="mt-1.5 text-[14px] font-medium text-charcoal">{label}</p>
            <p className="mt-0.5 text-[13px] text-graphite">{note}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {/* Engagement */}
        <section className={panel}>
          <h2 className={sectionTitle}>Engagement</h2>
          <ul className="divide-y divide-hairline">
            {engagement.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
                <span className="flex items-center gap-2 text-[#4a4a4a]">
                  <Icon className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                  {label}
                </span>
                <span className="font-semibold text-charcoal tabular-nums">{value}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Where views came from */}
        <section className={panel}>
          <h2 className={sectionTitle}>Where views came from (30 days)</h2>
          {analytics30Days && analytics30Days.top_referrers.length > 0 ? (
            <div className="space-y-3">
              {analytics30Days.top_referrers.map((referrer, index) => {
                const percentage =
                  analytics30Days.total_views > 0
                    ? (referrer.count / analytics30Days.total_views) * 100
                    : 0

                return (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between gap-3 text-[14px]">
                      <span className="min-w-0 truncate text-[#4a4a4a]">{referrer.referrer}</span>
                      <span className="shrink-0 font-semibold text-charcoal">
                        {referrer.count} ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f1f1f1]">
                      <div className="h-full bg-brand-600" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-[14px] text-graphite">
              No data yet. Share the link to your listing to get more views.
            </p>
          )}
        </section>
      </div>

      {/* Views over time */}
      {analytics30Days && analytics30Days.views_by_date.length > 0 && (
        <section className={panel}>
          <h2 className={sectionTitle}>Views over the last 30 days</h2>
          <div className="flex h-56 items-end gap-1">
            {analytics30Days.views_by_date.map((day, index) => {
              const maxViews = Math.max(
                ...analytics30Days.views_by_date.map((d) => d.count)
              )
              const height = maxViews > 0 ? (day.count / maxViews) * 100 : 0

              return (
                <div key={index} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-brand-600"
                    style={{ height: `${height}%` }}
                    title={`${day.date}: ${day.count} views`}
                  />
                  {index % 5 === 0 && (
                    <span className="origin-left rotate-45 text-[10px] text-graphite">
                      {new Date(day.date).toLocaleDateString('en-GB', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Suggestions */}
      <section className={panel}>
        <h2 className={sectionTitle}>Suggestions</h2>
        {tips.length > 0 ? (
          <ul className="space-y-3">
            {tips.map((tip) => (
              <li key={tip.title} className="rounded-[10px] bg-mint p-4">
                <p className="text-[14px] font-semibold text-navy">{tip.title}</p>
                <p className="mt-1 text-[14px] text-[#4a4a4a]">{tip.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-graphite">Nothing to suggest right now.</p>
        )}
      </section>
    </div>
  )
}

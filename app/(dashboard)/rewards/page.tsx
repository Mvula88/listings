import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, ChevronRight, Clock, Gift, Star, TrendingUp, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { getUserRewards, getRewardTransactions, getRewardRedemptions, getTierInfo, getNextTierInfo } from '@/lib/actions/rewards'

export const metadata = {
  title: 'Rewards | Propzuri',
  description: 'Your referral rewards and points',
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export default async function RewardsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get rewards data
  const { rewards } = await getUserRewards()
  const { transactions } = await getRewardTransactions()
  const { redemptions } = await getRewardRedemptions()

  if (!rewards) {
    return (
      <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
        <p className="text-[16px] font-semibold text-charcoal">We couldn&apos;t load your rewards</p>
        <p className="mt-1 text-[14px] text-graphite">Please refresh the page in a moment.</p>
      </div>
    )
  }

  const tierInfo = await getTierInfo(rewards.tier)
  const nextTier = await getNextTierInfo(rewards.lifetime_points)
  // Progress within the current tier band (tiers start at 0, 100, 250 and 500 points)
  const nextTierStart = rewards.lifetime_points + nextTier.pointsNeeded
  const progressToNextTier = nextTier.nextTier
    ? Math.min(100, ((rewards.lifetime_points - tierInfo.minPoints) / (nextTierStart - tierInfo.minPoints)) * 100)
    : 100

  const stats: { label: string; value: number; note: string; icon: LucideIcon }[] = [
    { label: 'Points to use', value: rewards.points, note: 'Available now', icon: Star },
    { label: 'Free featured listings', value: rewards.free_featured_listings, note: 'Credits to use', icon: Gift },
    { label: 'Points earned', value: rewards.lifetime_points, note: 'In total', icon: TrendingUp },
  ]

  // Only what the reward system actually gives (see award_referral_points in the database)
  const benefits = [
    '50 points for each referred friend whose first deal reaches the lawyer stage',
    'A free featured listing when you reach 100 points',
    'Use featured listing credits on your own listings',
  ]

  const sectionTitle = 'mb-3 text-[20px] font-bold text-charcoal md:text-[22px]'
  const empty = 'rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center'

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Rewards</h1>
        <p className="mt-1 text-[15px] text-graphite">Points you earn by referring friends, and what you can use them for.</p>
      </header>

      {/* Tier and progress */}
      <section aria-label="Your tier" className="rounded-[14px] border border-hairline bg-mint p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-brand-700">Your tier</p>
            <p className="mt-1 text-[26px] font-extrabold text-navy">{tierInfo.name}</p>
            <p className="text-[14px] text-graphite">{rewards.lifetime_points} points earned in total</p>
          </div>
          <div className="text-right">
            <p className="text-[32px] font-bold leading-none text-charcoal tabular-nums">{rewards.points}</p>
            <p className="mt-1 text-[14px] text-graphite">points to use</p>
          </div>
        </div>
        {nextTier.nextTier && (
          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="font-medium text-charcoal">Next: {capitalise(nextTier.nextTier)}</span>
              <span className="text-graphite">{nextTier.pointsNeeded} points to go</span>
            </div>
            <Progress value={progressToNextTier} className="h-2 bg-white" aria-label={`Progress to ${capitalise(nextTier.nextTier)}`} />
          </div>
        )}
      </section>

      {/* Numbers */}
      <section aria-label="Your points" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="rounded-[14px] border border-hairline bg-white p-4 md:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-medium text-charcoal">{label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint">
                <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} aria-hidden />
              </span>
            </div>
            <p className="mt-3 text-[28px] font-bold leading-none text-charcoal tabular-nums">{value}</p>
            <p className="mt-1.5 text-[13px] text-graphite">{note}</p>
          </div>
        ))}
      </section>

      {/* Benefits */}
      <section aria-labelledby="benefits">
        <h2 id="benefits" className={sectionTitle}>How rewards work</h2>
        <ul className="space-y-2.5 rounded-[14px] border border-hairline bg-white p-5">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2.5 text-[14px] text-charcoal">
              <CheckCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />
              {benefit}
            </li>
          ))}
        </ul>
      </section>

      {/* Links */}
      <section aria-label="Use your points" className="grid gap-3 sm:grid-cols-2">
        {[
          { href: '/referrals', label: 'Refer a friend', note: 'Earn 50 points per friend', icon: Gift },
          { href: '/properties', label: 'Use your credits', note: 'Feature one of your listings', icon: Star },
        ].map(({ href, label, note, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-[56px] items-center gap-3 rounded-[12px] border border-hairline bg-white px-4 py-3 transition-colors hover:bg-[#fafafa]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint">
              <Icon className="h-[18px] w-[18px] text-brand-600" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-medium text-charcoal">{label}</span>
              <span className="block text-[13px] text-graphite">{note}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-graphite" aria-hidden />
          </Link>
        ))}
      </section>

      {/* Points history */}
      <section aria-labelledby="points-history">
        <h2 id="points-history" className={sectionTitle}>Points history</h2>
        {transactions.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {transactions.map((transaction: any) => (
              <li key={transaction.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium text-charcoal">{transaction.reason}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-graphite">
                    <Clock className="h-3 w-3" aria-hidden />
                    {new Date(transaction.created_at).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })}
                    <span aria-hidden>·</span>
                    <span className="capitalize">{transaction.type}</span>
                  </p>
                </div>
                <span
                  className={`shrink-0 text-[16px] font-bold tabular-nums ${transaction.points > 0 ? 'text-brand-700' : 'text-charcoal'}`}
                >
                  {transaction.points > 0 ? '+' : ''}
                  {transaction.points}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className={empty}>
            <p className="text-[16px] font-semibold text-charcoal">No points yet</p>
            <p className="mt-1 text-[14px] text-graphite">Refer a friend to start earning.</p>
            <Link
              href="/referrals"
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              Refer a friend
            </Link>
          </div>
        )}
      </section>

      {/* Redemptions */}
      <section aria-labelledby="redemptions">
        <h2 id="redemptions" className={sectionTitle}>Used rewards</h2>
        {redemptions.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {redemptions.map((redemption: any) => (
              <li key={redemption.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium capitalize text-charcoal">
                    {redemption.reward_type.replace('_', ' ')}
                    <span className="ml-2 rounded-full bg-[#f4f4f4] px-2 py-0.5 text-[12px] font-medium normal-case text-charcoal">
                      {redemption.status}
                    </span>
                  </p>
                  {redemption.property && (
                    <p className="truncate text-[13px] text-graphite">{redemption.property.title}</p>
                  )}
                  <p className="mt-0.5 text-[13px] text-graphite">
                    Used {new Date(redemption.redeemed_at).toLocaleDateString()}
                    {redemption.expires_at && <> · Ends {new Date(redemption.expires_at).toLocaleDateString()}</>}
                  </p>
                </div>
                <span className="shrink-0 text-[14px] font-semibold text-graphite">
                  {redemption.points_cost > 0 ? `${redemption.points_cost} pts` : 'Free'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className={empty}>
            <p className="text-[16px] font-semibold text-charcoal">No rewards used yet</p>
            <p className="mt-1 text-[14px] text-graphite">Featured listing credits you use will show here.</p>
          </div>
        )}
      </section>
    </div>
  )
}

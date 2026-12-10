import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { ChevronRight, Gift, TrendingUp, Trophy, Users, type LucideIcon } from 'lucide-react'
import { CopyReferralButton } from '@/components/referrals/copy-referral-button'
import { getUserRewards } from '@/lib/actions/rewards'
import Link from 'next/link'

export const metadata = {
  title: 'Referral Program | Propzuri',
  description: 'Refer friends and earn rewards',
}

export default async function ReferralsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user profile with referral code
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, referred_by_profile:profiles!referred_by(full_name, email)')
    .eq('id', user.id)
    .single<{ referral_code: string; referred_by?: string; [key: string]: any }>()

  // Get referrals made by this user
  const { data: referrals, count: referralCount } = await supabase
    .from('profiles')
    .select('id, full_name, email, user_type, created_at', { count: 'exact' })
    .eq('referred_by', user.id)
    .order('created_at', { ascending: false })

  // Get rewards data
  const { rewards } = await getUserRewards()

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const referralLink = `${baseUrl}/register?ref=${profile?.referral_code}`

  const stats: { label: string; value: string | number; note: string; icon: LucideIcon }[] = [
    { label: 'People referred', value: referralCount || 0, note: 'Signed up with your link', icon: Users },
    { label: 'Reward points', value: rewards?.points || 0, note: `${rewards?.lifetime_points || 0} earned in total`, icon: Gift },
    {
      label: 'Tier',
      value: (rewards?.tier || 'bronze').replace(/^\w/, (c: string) => c.toUpperCase()),
      note: `${rewards?.free_featured_listings || 0} free featured listings to use`,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Refer a friend</h1>
        <p className="mt-1 text-[15px] text-graphite">Share Propzuri with people who are buying or selling property.</p>
      </header>

      {/* Numbers */}
      <section aria-label="Your referral numbers" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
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

      {/* Referral link */}
      <section aria-labelledby="your-link" className="rounded-[14px] border border-hairline bg-white p-5 md:p-6">
        <h2 id="your-link" className="text-[20px] font-bold text-charcoal md:text-[22px]">Your referral link</h2>
        <p className="mt-1 text-[14px] text-graphite">Send it by WhatsApp, email or social media.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={referralLink}
            readOnly
            aria-label="Your referral link"
            className="h-10 rounded-[10px] border-hairline font-mono text-sm"
          />
          <CopyReferralButton referralLink={referralLink} />
        </div>

        <div className="mt-5 rounded-[12px] bg-mint p-4">
          <h3 className="text-[15px] font-semibold text-charcoal">How it works</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[14px] text-[#4a4a4a]">
            <li>Share your link with a friend.</li>
            <li>They sign up with it.</li>
            <li>When their first deal reaches the lawyer stage, you earn 50 points.</li>
            <li>At 100 points you get a free featured listing.</li>
          </ol>
        </div>
      </section>

      {/* Benefits: only what the reward system actually gives */}
      <section aria-labelledby="benefits">
        <h2 id="benefits" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">What you each get</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-[14px] border border-hairline bg-white p-5">
            <h3 className="flex items-center gap-2 text-[16px] font-semibold text-charcoal">
              <Gift className="h-[18px] w-[18px] text-brand-600" aria-hidden />
              You
            </h3>
            <ul className="mt-2 space-y-1.5 text-[14px] text-graphite">
              <li>50 points for each friend whose first deal reaches the lawyer stage</li>
              <li>A free featured listing when you reach 100 points</li>
              <li>A higher tier as your points grow</li>
            </ul>
          </div>
          <div className="rounded-[14px] border border-hairline bg-white p-5">
            <h3 className="flex items-center gap-2 text-[16px] font-semibold text-charcoal">
              <Users className="h-[18px] w-[18px] text-brand-600" aria-hidden />
              Your friend
            </h3>
            <ul className="mt-2 space-y-1.5 text-[14px] text-graphite">
              <li>Free to list and sell during our launch</li>
              <li>Deal directly with buyers and sellers, no agent commission</li>
              <li>A verified lawyer handles the transfer</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Links to rewards and leaderboard */}
      <section aria-label="More" className="grid gap-3 sm:grid-cols-2">
        {[
          { href: '/rewards', label: 'Your rewards', note: 'Points, tier and history', icon: Gift },
          { href: '/leaderboard', label: 'Leaderboard', note: 'Top referrers', icon: Trophy },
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

      {/* Who referred you */}
      {profile?.referred_by && (
        <section aria-labelledby="referred-by" className="rounded-[14px] border border-hairline bg-white p-5">
          <h2 id="referred-by" className="text-[16px] font-semibold text-charcoal">You were referred by</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint">
              <Users className="h-5 w-5 text-brand-600" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium text-charcoal">{profile.referred_by_profile?.full_name || 'Unknown'}</p>
              <p className="truncate text-[13px] text-graphite">{profile.referred_by_profile?.email}</p>
            </div>
          </div>
        </section>
      )}

      {/* People you referred */}
      <section aria-labelledby="your-referrals">
        <h2 id="your-referrals" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">People you referred</h2>
        {referrals && referrals.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {referrals.map((referral: any) => (
              <li key={referral.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint">
                  <Users className="h-[18px] w-[18px] text-brand-600" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-charcoal">{referral.full_name || 'User'}</p>
                  <p className="text-[13px] text-graphite">{new Date(referral.created_at).toLocaleDateString()}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#f4f4f4] px-2.5 py-1 text-[12px] font-medium capitalize text-charcoal">
                  {referral.user_type}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
            <p className="text-[16px] font-semibold text-charcoal">No referrals yet</p>
            <p className="mt-1 text-[14px] text-graphite">Copy your link above and send it to someone who is buying or selling.</p>
          </div>
        )}
      </section>
    </div>
  )
}

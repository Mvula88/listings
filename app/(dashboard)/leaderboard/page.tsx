import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { getLeaderboard } from '@/lib/actions/rewards'

export const metadata = {
  title: 'Referral Leaderboard | Propzuri',
  description: 'Top referrers on Propzuri',
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function Avatar({ name, url, size }: { name: string; url?: string | null; size: number }) {
  return url ? (
    <Image src={url} alt={name} width={size} height={size} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-mint text-[15px] font-semibold text-brand-700"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default async function LeaderboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  // Get leaderboard
  const { leaderboard } = await getLeaderboard(50) as { leaderboard: any[] }

  // Get current user's rank if logged in
  let userRank: any = null
  if (user) {
    const userIndex = leaderboard.findIndex((entry: any) => entry.user_id === user.id)
    if (userIndex !== -1) {
      const userEntry = leaderboard[userIndex] as Record<string, any>
      if (userEntry) {
        userRank = {
          rank: userIndex + 1,
          ...userEntry,
        }
      }
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Leaderboard</h1>
        <p className="mt-1 text-[15px] text-graphite">People who have earned the most referral points.</p>
      </header>

      {/* Your rank */}
      {userRank && (
        <section aria-label="Your rank" className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-hairline bg-mint p-5">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-brand-700">Your rank</p>
            <p className="mt-1 text-[30px] font-extrabold leading-none text-navy">#{userRank.rank}</p>
          </div>
          <div className="text-right">
            <p className="text-[22px] font-bold text-charcoal tabular-nums">{userRank.lifetime_points} points</p>
            <p className="text-[14px] text-graphite">{capitalise(userRank.tier)} tier</p>
          </div>
        </section>
      )}

      {/* Rankings */}
      <section aria-labelledby="rankings">
        <h2 id="rankings" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">Rankings</h2>
        {leaderboard.length > 0 ? (
          <ol className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {leaderboard.map((entry: any, index: number) => {
              const rank = index + 1
              const isCurrentUser = user && entry.user_id === user.id
              return (
                <li
                  key={entry.user_id}
                  className={`flex items-center gap-3 px-4 py-3 ${isCurrentUser ? 'bg-mint' : ''}`}
                >
                  <span
                    className={`w-8 shrink-0 text-center text-[16px] font-bold tabular-nums ${rank <= 3 ? 'text-brand-700' : 'text-graphite'}`}
                  >
                    {rank}
                  </span>
                  <Avatar name={entry.user.full_name} url={entry.user.avatar_url} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium text-charcoal">
                      {entry.user.full_name}
                      {isCurrentUser && (
                        <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold text-brand-700">You</span>
                      )}
                    </p>
                    <p className="text-[13px] text-graphite">{capitalise(entry.tier)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[18px] font-bold text-charcoal tabular-nums">{entry.lifetime_points}</p>
                    <p className="text-[12px] text-graphite">points</p>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
            <p className="text-[16px] font-semibold text-charcoal">No one on the leaderboard yet</p>
            <p className="mt-1 text-[14px] text-graphite">Refer a friend and you could be first.</p>
            <Link
              href="/referrals"
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-[14px] font-semibold text-white hover:bg-brand-700"
            >
              Refer a friend
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}

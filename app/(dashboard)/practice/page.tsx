import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  Briefcase,
  Star,
  DollarSign,
  Award,
  MapPin,
  Phone,
  Mail,
  Globe,
  CheckCircle,
  Clock,
  Edit
} from 'lucide-react'
import Link from 'next/link'

export default async function PracticePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, email, phone')
    .eq('id', user.id)
    .single<{ user_type: string; email: string; full_name: string; [key: string]: any }>()

  if (profile?.user_type !== 'lawyer') {
    redirect('/dashboard')
  }

  // Get lawyer record
  const { data: lawyer } = await (supabase as any)
    .from('lawyers')
    .select('*')
    .eq('profile_id', user.id)
    .single()

  if (!lawyer) {
    redirect('/lawyers/onboarding')
  }

  // Get all transactions stats
  const { data: transactions } = await supabase
    .from('transactions')
    .select('id, status, platform_fee_amount, lawyer_commission_amount, fee_collected, fee_remitted, created_at')
    .or(`buyer_lawyer_id.eq.${lawyer.id},seller_lawyer_id.eq.${lawyer.id}`)

  // Get reviews for this lawyer
  const { data: reviews } = await supabase
    .from('lawyer_reviews')
    .select('*')
    .eq('lawyer_id', lawyer.id)
    .order('created_at', { ascending: false })

  // Calculate stats
  const totalTransactions = transactions?.length || 0
  const completedTransactions = transactions?.filter((t: any) => t.status === 'completed').length || 0
  const activeTransactions = transactions?.filter((t: any) => t.status === 'in_progress' || t.status === 'pending').length || 0

  const totalEarnings = transactions
    ?.filter((t: any) => t.fee_collected)
    .reduce((sum: number, t: any) => sum + (parseFloat(String(t.lawyer_commission_amount)) || 0), 0) || 0

  const avgRating = reviews?.length
    ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
    : 0

  const verificationStatus = lawyer.verified ? 'approved' : 'pending'

  const stats = [
    { label: 'All deals', value: String(totalTransactions), note: 'Since you joined', icon: Briefcase },
    {
      label: 'Completed',
      value: String(completedTransactions),
      note: totalTransactions > 0 ? `${Math.round((completedTransactions / totalTransactions) * 100)}% of your deals` : 'None yet',
      icon: CheckCircle,
    },
    { label: 'Active deals', value: String(activeTransactions), note: 'In progress', icon: Clock },
    {
      label: 'Commission earned',
      value: `R${totalEarnings.toLocaleString()}`,
      // New deals carry no platform fee during the launch, so there is no commission on them yet
      note: totalEarnings > 0 ? '10% of platform fees collected' : 'No commission during our launch',
      icon: DollarSign,
    },
  ]

  const details = [
    lawyer.years_experience ? { icon: Award, text: `${lawyer.years_experience} years of experience` } : null,
    lawyer.bar_number ? { icon: CheckCircle, text: `Bar number: ${lawyer.bar_number}` } : null,
    profile?.email ? { icon: Mail, text: profile.email } : null,
    lawyer.office_phone ? { icon: Phone, text: lawyer.office_phone } : null,
    lawyer.office_address ? { icon: MapPin, text: lawyer.office_address } : null,
  ].filter(Boolean) as { icon: typeof Mail; text: string }[]

  const sectionTitle = 'mb-3 text-[20px] font-bold text-charcoal md:text-[22px]'

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Your practice</h1>
          <p className="mt-1 text-[15px] text-graphite">Your profile as buyers and sellers see it, and how your deals are going.</p>
        </div>
        <Link
          href="/settings"
          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[14px] font-medium text-charcoal hover:bg-[#f4f4f4]"
        >
          <Edit className="h-4 w-4" aria-hidden />
          Edit profile
        </Link>
      </header>

      {/* Verification */}
      {verificationStatus !== 'approved' && (
        <div className="rounded-[14px] border border-amber-200 bg-amber-50 p-4">
          <p className="text-[15px] font-semibold text-amber-900">Verification pending</p>
          <p className="mt-0.5 text-[14px] text-amber-900">
            We are checking your practice details. This usually takes 1 to 2 business days.
          </p>
        </div>
      )}

      {/* Profile */}
      <section aria-label="Practice profile" className="rounded-[14px] border border-hairline bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mint">
              <Briefcase className="h-6 w-6 text-brand-600" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-bold text-charcoal">{lawyer.firm_name || profile?.full_name}</h2>
              {verificationStatus === 'approved' ? (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-[12px] font-semibold text-brand-700">
                  <CheckCircle className="h-3 w-3" aria-hidden />
                  Verified
                </span>
              ) : (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#f4f4f4] px-2 py-0.5 text-[12px] font-medium text-charcoal">
                  <Clock className="h-3 w-3" aria-hidden />
                  Pending verification
                </span>
              )}
            </div>
          </div>
          {avgRating > 0 && (
            <p className="flex items-center gap-1 text-[14px]">
              <Star className="h-4 w-4 fill-charcoal text-charcoal" aria-hidden />
              <span className="font-semibold text-charcoal">{avgRating.toFixed(1)}</span>
              <span className="text-graphite">({reviews?.length} reviews)</span>
            </p>
          )}
        </div>

        {lawyer.practice_areas && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(Array.isArray(lawyer.practice_areas) ? lawyer.practice_areas : [lawyer.practice_areas]).map((area: string) => (
              <span key={area} className="rounded-full border border-hairline px-2.5 py-1 text-[12px] font-medium text-charcoal">
                {area}
              </span>
            ))}
          </div>
        )}

        {(details.length > 0 || lawyer.website) && (
          <ul className="mt-4 grid gap-2 text-[14px] text-charcoal sm:grid-cols-2">
            {details.map(({ icon: Icon, text }) => (
              <li key={text} className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                <span className="truncate">{text}</span>
              </li>
            ))}
            {lawyer.website && (
              <li className="flex min-w-0 items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                <a href={lawyer.website} target="_blank" rel="noopener noreferrer" className="truncate text-brand-700 hover:underline">
                  {lawyer.website}
                </a>
              </li>
            )}
          </ul>
        )}
      </section>

      {/* Numbers */}
      <section aria-label="Your deals" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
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

      {/* Reviews */}
      <section aria-labelledby="reviews">
        <h2 id="reviews" className={sectionTitle}>Client reviews</h2>
        {!reviews || reviews.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
            <p className="text-[16px] font-semibold text-charcoal">No reviews yet</p>
            <p className="mt-1 text-[14px] text-graphite">Reviews appear here after clients rate your service.</p>
          </div>
        ) : (
          <ul className="divide-y divide-hairline rounded-[14px] border border-hairline bg-white">
            {reviews.map((review: any) => (
              <li key={review.id} className="px-4 py-3.5">
                <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      aria-hidden
                      className={`h-4 w-4 ${star <= review.rating ? 'fill-charcoal text-charcoal' : 'text-[#d6d6d6]'}`}
                    />
                  ))}
                  <span className="ml-2 text-[13px] text-graphite">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
                {review.comment && <p className="mt-1.5 text-[14px] text-charcoal">{review.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick links */}
      <section aria-label="Quick links" className="grid gap-3 sm:grid-cols-3">
        {[
          { href: '/lawyer-deals', label: 'Your deals', note: 'Deals you are handling' },
          { href: '/clients', label: 'Clients', note: 'Client history and contacts' },
          { href: '/messages', label: 'Messages', note: 'Talk to clients' },
        ].map(({ href, label, note }) => (
          <Link
            key={href}
            href={href}
            className="rounded-[12px] border border-hairline bg-white px-4 py-3 transition-colors hover:bg-[#fafafa]"
          >
            <span className="block text-[15px] font-medium text-charcoal">{label}</span>
            <span className="block text-[13px] text-graphite">{note}</span>
          </Link>
        ))}
      </section>
    </div>
  )
}

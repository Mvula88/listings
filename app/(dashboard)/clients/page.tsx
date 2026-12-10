import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Users, Mail, Phone, Building, User } from 'lucide-react'
import Link from 'next/link'

interface Client {
  id: string
  full_name: string
  email: string
  phone: string | null
  user_type: string
  transaction_count: number
  transactions: Array<{
    id: string
    status: string
    property_title: string
    created_at: string
  }>
}

export default async function ClientsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single<{ user_type: string }>()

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

  // Get all transactions where this lawyer is involved
  const { data: transactions } = await supabase
    .from('transactions')
    .select(`
      id,
      status,
      created_at,
      buyer_id,
      seller_id,
      buyer_lawyer_id,
      seller_lawyer_id,
      property:properties (
        title
      ),
      buyer:buyer_id (
        id,
        full_name,
        email,
        phone,
        user_type
      ),
      seller:seller_id (
        id,
        full_name,
        email,
        phone,
        user_type
      )
    `)
    .or(`buyer_lawyer_id.eq.${lawyer.id},seller_lawyer_id.eq.${lawyer.id}`)
    .order('created_at', { ascending: false })

  // Extract unique clients from transactions
  const clientsMap = new Map<string, Client>()

  transactions?.forEach((t: any) => {
    // Add buyer as client
    if (t.buyer && t.buyer.id) {
      const existingBuyer = clientsMap.get(t.buyer.id)
      if (existingBuyer) {
        existingBuyer.transaction_count++
        existingBuyer.transactions.push({
          id: t.id,
          status: t.status,
          property_title: t.property?.title || 'Unknown Property',
          created_at: t.created_at
        })
      } else {
        clientsMap.set(t.buyer.id, {
          id: t.buyer.id,
          full_name: t.buyer.full_name || 'Unknown',
          email: t.buyer.email || '',
          phone: t.buyer.phone,
          user_type: 'buyer',
          transaction_count: 1,
          transactions: [{
            id: t.id,
            status: t.status,
            property_title: t.property?.title || 'Unknown Property',
            created_at: t.created_at
          }]
        })
      }
    }

    // Add seller as client
    if (t.seller && t.seller.id) {
      const existingSeller = clientsMap.get(t.seller.id)
      if (existingSeller) {
        existingSeller.transaction_count++
        existingSeller.transactions.push({
          id: t.id,
          status: t.status,
          property_title: t.property?.title || 'Unknown Property',
          created_at: t.created_at
        })
      } else {
        clientsMap.set(t.seller.id, {
          id: t.seller.id,
          full_name: t.seller.full_name || 'Unknown',
          email: t.seller.email || '',
          phone: t.seller.phone,
          user_type: 'seller',
          transaction_count: 1,
          transactions: [{
            id: t.id,
            status: t.status,
            property_title: t.property?.title || 'Unknown Property',
            created_at: t.created_at
          }]
        })
      }
    }
  })

  const clients = Array.from(clientsMap.values())
  const buyers = clients.filter(c => c.user_type === 'buyer')
  const sellers = clients.filter(c => c.user_type === 'seller')

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  // One accent colour: green for done, red for cancelled, grey for the rest
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-mint text-brand-700'
      case 'cancelled':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-[#f4f4f4] text-charcoal'
    }
  }

  const stats = [
    { label: 'All clients', value: clients.length, note: 'From all your deals', icon: Users },
    { label: 'Buyers', value: buyers.length, note: 'Buying property', icon: User },
    { label: 'Sellers', value: sellers.length, note: 'Selling property', icon: Building },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Clients</h1>
        <p className="mt-1 text-[15px] text-graphite">Buyers and sellers from the deals you handle.</p>
      </header>

      <section aria-label="Client numbers" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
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

      <section aria-labelledby="all-clients">
        <h2 id="all-clients" className="mb-3 text-[20px] font-bold text-charcoal md:text-[22px]">All clients</h2>
        {clients.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-[#d6d6d6] px-6 py-10 text-center">
            <p className="text-[16px] font-semibold text-charcoal">No clients yet</p>
            <p className="mt-1 text-[14px] text-graphite">Clients appear here when you are chosen as the lawyer on a deal.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {clients.map((client) => (
              <li key={client.id} className="rounded-[14px] border border-hairline bg-white p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-11 w-11 shrink-0">
                    <AvatarFallback className="bg-mint text-[14px] font-semibold text-brand-700">
                      {getInitials(client.full_name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-charcoal">{client.full_name}</h3>
                      <span className="rounded-full bg-[#f4f4f4] px-2 py-0.5 text-[12px] font-medium text-charcoal">
                        {client.user_type === 'buyer' ? 'Buyer' : 'Seller'}
                      </span>
                      <span className="text-[13px] text-graphite">
                        {client.transaction_count} {client.transaction_count === 1 ? 'deal' : 'deals'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-graphite">
                      <span className="flex min-w-0 items-center gap-1">
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span className="truncate">{client.email}</span>
                      </span>
                      {client.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" aria-hidden />
                          {client.phone}
                        </span>
                      )}
                    </div>

                    {/* Recent deals */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {client.transactions.slice(0, 3).map((t) => (
                        <Link
                          key={t.id}
                          href={`/lawyer-deals/${t.id}`}
                          className={`max-w-full truncate rounded-full px-2.5 py-1 text-[12px] font-medium hover:underline ${getStatusColor(t.status)}`}
                        >
                          {t.property_title.slice(0, 30)}{t.property_title.length > 30 ? '...' : ''}
                        </Link>
                      ))}
                      {client.transactions.length > 3 && (
                        <span className="rounded-full bg-[#f4f4f4] px-2.5 py-1 text-[12px] text-graphite">
                          +{client.transactions.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <a
                      href={`mailto:${client.email}`}
                      aria-label={`Email ${client.full_name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-hairline text-charcoal hover:bg-[#f4f4f4]"
                    >
                      <Mail className="h-4 w-4" aria-hidden />
                    </a>
                    {client.phone && (
                      <a
                        href={`tel:${client.phone}`}
                        aria-label={`Call ${client.full_name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-hairline text-charcoal hover:bg-[#f4f4f4]"
                      >
                        <Phone className="h-4 w-4" aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

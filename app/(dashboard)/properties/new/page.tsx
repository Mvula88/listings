import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PropertyForm } from '@/components/properties/property-form'
import { Toaster } from 'sonner'

export default async function NewPropertyPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get countries for dropdown, and the seller's name for the proof of ownership
  const [{ data: countries }, { data: profile }] = await Promise.all([
    supabase.from('countries').select('*').eq('is_active', true).order('name'),
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
  ])

  return (
    <div className="max-w-3xl">
      <Toaster position="top-center" />

      <header className="mb-6 md:mb-8">
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">List your property</h1>
        <p className="mt-1 text-[15px] text-graphite">
          Fill in the details below. Listing on Propzuri is free. You will also need your ID and proof that you own the property.
        </p>
      </header>

      <PropertyForm countries={countries || []} sellerName={(profile as { full_name?: string } | null)?.full_name ?? ''} />
    </div>
  )
}

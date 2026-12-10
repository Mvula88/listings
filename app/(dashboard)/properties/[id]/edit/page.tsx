import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { PropertyEditForm } from '@/components/properties/property-edit-form'
import { Toaster } from 'sonner'

interface EditPropertyPageProps {
  params: Promise<{ id: string }>
}

export default async function EditPropertyPage({ params }: EditPropertyPageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get the property with images
  const { data: property, error } = await supabase
    .from('properties')
    .select(`
      *,
      property_images (
        id,
        url,
        alt_text,
        order_index
      )
    `)
    .eq('id', id)
    .single() as { data: any; error: any }

  if (error || !property) {
    notFound()
  }

  // Verify ownership
  if (property.seller_id !== user.id) {
    redirect('/properties')
  }

  // Get countries for dropdown
  const { data: countries } = await supabase
    .from('countries')
    .select('*')
    .eq('is_active', true)
    .order('name')

  return (
    <div className="max-w-3xl">
      <Toaster position="top-center" />

      <header className="mb-6 md:mb-8">
        <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Edit listing</h1>
        <p className="mt-1 text-[15px] text-graphite">Update the details and photos of your property.</p>
      </header>

      <PropertyEditForm
        property={property}
        countries={countries || []}
      />
    </div>
  )
}

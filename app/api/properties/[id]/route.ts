import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { withRateLimit, apiRateLimit } from '@/lib/security/rate-limit'
import { contactDetailsError } from '@/lib/safety/contact-details'

const EDITABLE_FIELDS = [
  'title', 'description', 'property_type', 'listing_type', 'price', 'currency',
  'bedrooms', 'bathrooms', 'square_meters', 'address_line1', 'address_line2',
  'city', 'province', 'postal_code', 'country_id', 'latitude', 'longitude',
] as const

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET a single property
export async function GET(request: Request, { params }: RouteParams) {
  try {
    // Apply rate limiting
    const rateLimitResponse = await withRateLimit(request, apiRateLimit)
    if (rateLimitResponse) return rateLimitResponse

    const { id } = await params
    const supabase = await createClient()

    const { data: property, error } = await supabase
      .from('properties')
      .select(`
        *,
        property_images (
          id,
          url,
          alt_text,
          order_index
        ),
        country:countries (
          id,
          name,
          currency,
          currency_symbol
        )
      `)
      .eq('id', id)
      .single()

    if (error || !property) {
      return NextResponse.json(
        { success: false, error: 'Property not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: property })
  } catch (error: any) {
    console.error('GET property error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PATCH update a property
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    // Apply rate limiting
    const rateLimitResponse = await withRateLimit(request, apiRateLimit)
    if (rateLimitResponse) return rateLimitResponse

    const { id } = await params
    const supabase = await createClient()

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Verify ownership
    const { data: property } = await supabase
      .from('properties')
      .select('seller_id')
      .eq('id', id)
      .single() as { data: { seller_id: string } | null; error: any }

    if (!property || property.seller_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Get update data
    const body = await request.json()
    // Only the listing's own details; status, review and verification are set by Propzuri.
    // Editing a live listing sends it back for review (database trigger).
    const changes: Record<string, unknown> = {}
    for (const key of EDITABLE_FIELDS) {
      if (body && Object.prototype.hasOwnProperty.call(body, key)) changes[key] = body[key]
    }

    // Update property
    const { error: updateError } = await (supabase
      .from('properties') as any)
      .update({
        ...changes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      console.error('Update error:', updateError)
      return NextResponse.json(
        { success: false, error: contactDetailsError(updateError) ?? 'Failed to update property' },
        { status: 400 }
      )
    }

    // Revalidate paths
    revalidatePath('/dashboard')
    revalidatePath('/browse')
    revalidatePath('/properties')
    revalidatePath(`/properties/${id}`)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('PATCH property error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE a property (soft delete)
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    // Apply rate limiting
    const rateLimitResponse = await withRateLimit(request, apiRateLimit)
    if (rateLimitResponse) return rateLimitResponse

    const { id } = await params
    const supabase = await createClient()

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Verify ownership
    const { data: property } = await supabase
      .from('properties')
      .select('seller_id')
      .eq('id', id)
      .single() as { data: { seller_id: string } | null; error: any }

    if (!property || property.seller_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Soft delete
    const { error: deleteError } = await (supabase
      .from('properties') as any)
      .update({
        status: 'withdrawn',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (deleteError) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete property' },
        { status: 400 }
      )
    }

    // Revalidate paths
    revalidatePath('/dashboard')
    revalidatePath('/browse')
    revalidatePath('/properties')

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('DELETE property error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

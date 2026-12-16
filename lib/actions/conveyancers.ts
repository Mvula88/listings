'use server'

import { revalidatePath } from 'next/cache'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createNotification } from '@/lib/notifications/create'

/**
 * A buyer or seller chooses the conveyancer for their side of a deal. Runs on the server so the
 * choice is checked (verified, available lawyer in the property's country) and the lawyer and the
 * other party are told about it.
 */
export async function selectConveyancer(transactionId: string, lawyerId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Please log in again.' }

  const { data: tx } = await (supabase as any)
    .from('transactions')
    .select('id, status, buyer_id, seller_id, lawyer_buyer_id, lawyer_seller_id, property:properties(title, country_id)')
    .eq('id', transactionId)
    .single()
  if (!tx) return { success: false, error: 'We could not find this deal.' }

  const role = tx.buyer_id === user.id ? 'buyer' : tx.seller_id === user.id ? 'seller' : null
  if (!role) return { success: false, error: 'You are not part of this deal.' }
  if (tx.status === 'completed' || tx.status === 'cancelled') {
    return { success: false, error: 'This deal is closed.' }
  }
  if ((role === 'buyer' ? tx.lawyer_buyer_id : tx.lawyer_seller_id)) {
    return { success: false, error: 'You have already chosen your conveyancer.' }
  }

  const service = createServiceClient()
  const { data: lawyer } = await (service.from('lawyers') as any)
    .select('id, profile_id, firm_name, verified, available, country_id')
    .eq('id', lawyerId)
    .single()
  if (!lawyer || !lawyer.verified || lawyer.available === false) {
    return { success: false, error: 'This conveyancer is not available. Please choose another.' }
  }
  if (tx.property?.country_id && lawyer.country_id && lawyer.country_id !== tx.property.country_id) {
    return { success: false, error: 'This conveyancer does not work in the country of this property.' }
  }

  const column = role === 'buyer' ? 'lawyer_buyer_id' : 'lawyer_seller_id'
  const bothChosen = role === 'buyer' ? Boolean(tx.lawyer_seller_id) : Boolean(tx.lawyer_buyer_id)
  const update: Record<string, unknown> = { [column]: lawyer.id }
  if (bothChosen) {
    update.status = 'lawyers_selected'
    update.lawyers_selected_at = new Date().toISOString()
  }

  const { error } = await (supabase.from('transactions') as any).update(update).eq('id', tx.id).is(column, null)
  if (error) {
    console.error('selectConveyancer update failed:', error)
    return { success: false, error: 'We could not save your choice. Please try again.' }
  }

  // History record (not needed for the flow, so a failure here is only logged)
  const { error: matchError } = await (service.from('lawyer_matches') as any).insert({
    transaction_id: tx.id,
    user_id: user.id,
    lawyer_id: lawyer.id,
    user_type: role,
    status: 'selected',
    selected_at: new Date().toISOString(),
  })
  if (matchError) console.error('lawyer_matches insert failed:', matchError)

  const title = tx.property?.title || 'a property'
  if (lawyer.profile_id) {
    await createNotification({
      userId: lawyer.profile_id,
      type: 'lawyer_deal_assigned',
      title: 'New deal for you',
      message: `The ${role} of "${title}" chose you as their conveyancer. Open the deal to get in touch.`,
      data: { transaction_id: tx.id },
    })
  }
  const otherId = role === 'buyer' ? tx.seller_id : tx.buyer_id
  if (otherId) {
    await createNotification({
      userId: otherId,
      type: 'transaction',
      title: 'Conveyancer chosen',
      message: `The ${role} of "${title}" chose ${lawyer.firm_name} as their conveyancer.`,
      data: { transaction_id: tx.id },
    })
  }

  revalidatePath(`/transactions/${tx.id}`)
  revalidatePath('/transactions')
  revalidatePath('/lawyer-deals')
  return { success: true }
}

/**
 * A lawyer opens the Propzuri chat with one of their clients: a buyer or seller on a deal
 * where this lawyer was chosen. Reuses the chat they already have about that property.
 */
export async function openClientConversation(clientId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false as const, error: 'Please log in again.' }
  if (!clientId || clientId === user.id) return { success: false as const, error: 'Choose a client to message.' }

  const { data: lawyer } = await (supabase as any).from('lawyers').select('id').eq('profile_id', user.id).maybeSingle()
  if (!lawyer) return { success: false as const, error: 'Only conveyancers can message clients from here.' }

  // The newest deal this lawyer handles where this person is the buyer or seller
  const { data: deals } = await (supabase as any)
    .from('transactions')
    .select('id, property_id, buyer_id, seller_id, created_at')
    .or(`lawyer_buyer_id.eq.${lawyer.id},lawyer_seller_id.eq.${lawyer.id}`)
    .order('created_at', { ascending: false })
  const deal = (deals || []).find((t: any) => t.buyer_id === clientId || t.seller_id === clientId)
  if (!deal) return { success: false as const, error: 'This person is not a client on any of your deals.' }

  let query = (supabase.from('conversations') as any)
    .select('id')
    .contains('participants', [user.id, clientId])
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
  query = deal.property_id ? query.eq('property_id', deal.property_id) : query.is('property_id', null)
  const { data: existing } = await query
  if (existing?.[0]?.id) return { success: true as const, conversationId: existing[0].id as string }

  const { data: created, error } = await (supabase.from('conversations') as any)
    .insert({ participants: [user.id, clientId], property_id: deal.property_id, status: 'active' })
    .select('id')
    .single()
  if (error || !created) {
    console.error('openClientConversation failed:', error)
    return { success: false as const, error: 'Could not open the chat. Please try again.' }
  }

  revalidatePath('/messages')
  return { success: true as const, conversationId: created.id as string }
}

/**
 * A buyer or seller opens the Propzuri chat with a conveyancer on their deal (their own or the
 * other side's). Reuses the chat they already have about that property.
 */
export async function openDealLawyerConversation(transactionId: string, lawyerId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false as const, error: 'Please log in again.' }

  const { data: tx } = await (supabase as any)
    .from('transactions')
    .select('id, property_id, buyer_id, seller_id, lawyer_buyer_id, lawyer_seller_id')
    .eq('id', transactionId)
    .single()
  if (!tx || (tx.buyer_id !== user.id && tx.seller_id !== user.id)) {
    return { success: false as const, error: 'We could not find this deal.' }
  }
  if (!lawyerId || (lawyerId !== tx.lawyer_buyer_id && lawyerId !== tx.lawyer_seller_id)) {
    return { success: false as const, error: 'This conveyancer is not on your deal.' }
  }

  const { data: lawyer } = await (createServiceClient().from('lawyers') as any)
    .select('profile_id')
    .eq('id', lawyerId)
    .single()
  if (!lawyer?.profile_id) return { success: false as const, error: 'This conveyancer can not be messaged right now.' }
  if (lawyer.profile_id === user.id) return { success: false as const, error: 'You can not message yourself.' }

  let query = (supabase.from('conversations') as any)
    .select('id')
    .contains('participants', [user.id, lawyer.profile_id])
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
  query = tx.property_id ? query.eq('property_id', tx.property_id) : query.is('property_id', null)
  const { data: existing } = await query
  if (existing?.[0]?.id) return { success: true as const, conversationId: existing[0].id as string }

  const { data: created, error } = await (supabase.from('conversations') as any)
    .insert({ participants: [user.id, lawyer.profile_id], property_id: tx.property_id, status: 'active' })
    .select('id')
    .single()
  if (error || !created) {
    console.error('openDealLawyerConversation failed:', error)
    return { success: false as const, error: 'Could not open the chat. Please try again.' }
  }

  revalidatePath('/messages')
  return { success: true as const, conversationId: created.id as string }
}

/**
 * A conveyancer on a deal posts the step the transfer has reached, with an optional note.
 * Buyer and seller are notified. "Registered" also marks the deal completed.
 */
export async function postTransferUpdate(transactionId: string, stage: string, note?: string) {
  const { STAGE_KEYS, stageLabel } = await import('@/lib/transfer/stages')
  if (!STAGE_KEYS.includes(stage as any)) return { success: false as const, error: 'Choose a step.' }
  const cleanNote = (note || '').trim().slice(0, 1000) || null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false as const, error: 'Please log in again.' }

  const { data: lawyer } = await (supabase as any).from('lawyers').select('id, firm_name').eq('profile_id', user.id).maybeSingle()
  if (!lawyer) return { success: false as const, error: 'Only conveyancers can update the transfer.' }

  const { data: tx } = await (supabase as any)
    .from('transactions')
    .select('id, status, buyer_id, seller_id, lawyer_buyer_id, lawyer_seller_id, property:properties(title)')
    .eq('id', transactionId)
    .single()
  if (!tx || (tx.lawyer_buyer_id !== lawyer.id && tx.lawyer_seller_id !== lawyer.id)) {
    return { success: false as const, error: 'You are not a conveyancer on this deal.' }
  }
  if (tx.status === 'completed' || tx.status === 'cancelled') {
    return { success: false as const, error: 'This deal is closed.' }
  }

  const { error } = await (supabase.from('transaction_updates') as any).insert({
    transaction_id: tx.id,
    lawyer_id: lawyer.id,
    posted_by: user.id,
    stage,
    note: cleanNote,
  })
  if (error) {
    console.error('postTransferUpdate insert failed:', error)
    return { success: false as const, error: 'Could not save the update. Please try again.' }
  }

  // Keep the deal's status in step: work has started, or ownership has transferred
  const service = createServiceClient()
  const now = new Date().toISOString()
  if (stage === 'registered') {
    await (service.from('transactions') as any)
      .update({ status: 'completed', completed_at: now, deal_closed_at: now, deal_closed_by: user.id })
      .eq('id', tx.id)
  } else if (tx.status !== 'in_progress') {
    await (service.from('transactions') as any).update({ status: 'in_progress' }).eq('id', tx.id)
  }

  const title = tx.property?.title || 'your property'
  const label = stageLabel(stage)
  for (const userId of [tx.buyer_id, tx.seller_id].filter(Boolean)) {
    await createNotification({
      userId,
      type: 'transaction',
      title: stage === 'registered' ? 'Transfer registered' : 'Transfer update',
      message: `${lawyer.firm_name || 'Your conveyancer'}: "${title}" is now at "${label}".${cleanNote ? ` ${cleanNote}` : ''}`,
      data: { transaction_id: tx.id },
    })
  }

  revalidatePath(`/transactions/${tx.id}`)
  revalidatePath(`/lawyer-deals/${tx.id}`)
  revalidatePath('/lawyer-deals')
  return { success: true as const }
}

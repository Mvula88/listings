'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getActiveModerator } from '@/lib/moderation/access'
import { checkRateLimit, emailRateLimit } from '@/lib/security/rate-limit'
import { reportReasons, type ReportTarget } from '@/lib/reports/reasons'

type Result = { success: true } | { success: false; error: string }

/** Report a listing or a person to the Propzuri team. */
export async function reportContent(input: {
  target: ReportTarget
  targetId: string
  reason: string
  details?: string
}): Promise<Result> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Please sign in to report.' }

  const reasons = reportReasons[input.target]
  if (!reasons || !reasons.some((r) => r.value === input.reason)) {
    return { success: false, error: 'Choose a reason.' }
  }
  if (!/^[0-9a-f-]{36}$/i.test(input.targetId || '')) return { success: false, error: 'Something went wrong.' }
  if (input.target === 'user' && input.targetId === user.id) return { success: false, error: 'You cannot report yourself.' }

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const limit = await checkRateLimit(emailRateLimit, `report:${user.id}:${ip}`)
  if (!limit.success) return { success: false, error: 'Too many reports. Please try again later.' }

  const service = createServiceClient()
  // One open report per person per listing or user is enough
  const { data: existing } = await (service.from('content_flags') as any)
    .select('id')
    .eq('resource_type', input.target)
    .eq('resource_id', input.targetId)
    .eq('flagged_by', user.id)
    .eq('status', 'pending')
    .maybeSingle()
  if (existing) return { success: true }

  const { error } = await (service.from('content_flags') as any).insert({
    resource_type: input.target,
    resource_id: input.targetId,
    flagged_by: user.id,
    reason: input.reason,
    description: (input.details || '').trim().slice(0, 1000) || null,
    status: 'pending',
  })
  if (error) {
    console.error('Report failed:', error)
    return { success: false, error: 'Could not send the report. Please try again.' }
  }

  revalidatePath('/moderator/reports')
  return { success: true }
}

export interface ReportRow {
  id: string
  resource_type: ReportTarget
  resource_id: string
  reason: string
  description: string | null
  status: string
  created_at: string
  resolution_notes: string | null
  reporter: { full_name: string | null } | null
  /** Listing title, or the reported person's name */
  subject: string
  /** Where the moderator can look */
  href: string | null
}

/** Reports for the moderator queue (newest first). */
export async function getReports(status: 'pending' | 'closed' = 'pending'): Promise<ReportRow[]> {
  if (!(await getActiveModerator())) return []
  const service = createServiceClient()
  let query = (service.from('content_flags') as any)
    .select('id, resource_type, resource_id, reason, description, status, created_at, resolution_notes, reporter:profiles!flagged_by(full_name)')
    .in('resource_type', ['property', 'user'])
    .order('created_at', { ascending: false })
    .limit(200)
  query = status === 'pending' ? query.eq('status', 'pending') : query.neq('status', 'pending')
  const { data } = await query
  const rows = (data || []) as any[]

  const propertyIds = rows.filter((r) => r.resource_type === 'property').map((r) => r.resource_id)
  const userIds = rows.filter((r) => r.resource_type === 'user').map((r) => r.resource_id)
  const [{ data: props }, { data: people }] = await Promise.all([
    propertyIds.length
      ? (service.from('properties') as any).select('id, title').in('id', propertyIds)
      : Promise.resolve({ data: [] }),
    userIds.length
      ? (service.from('profiles') as any).select('id, full_name').in('id', userIds)
      : Promise.resolve({ data: [] }),
  ])
  const titles = new Map((props || []).map((p: any) => [p.id, p.title]))
  const names = new Map((people || []).map((p: any) => [p.id, p.full_name]))

  return rows.map((r) => ({
    ...r,
    subject:
      r.resource_type === 'property'
        ? (titles.get(r.resource_id) as string) ?? 'Deleted listing'
        : (names.get(r.resource_id) as string) ?? 'Unknown person',
    href: r.resource_type === 'property' ? `/moderator/listings/${r.resource_id}` : null,
  }))
}

/** Close a report: 'actioned' when something was done, 'no_issue' when nothing was wrong. */
export async function resolveReport(id: string, outcome: 'actioned' | 'no_issue', notes: string): Promise<Result> {
  const moderator = await getActiveModerator()
  if (!moderator) return { success: false, error: 'Moderator access required.' }
  const { error } = await (createServiceClient().from('content_flags') as any)
    .update({
      status: outcome === 'actioned' ? 'approved' : 'rejected',
      resolution_notes: (notes || '').trim().slice(0, 1000) || null,
      reviewed_by: moderator.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'pending')
  if (error) return { success: false, error: 'Could not close the report.' }
  revalidatePath('/moderator/reports')
  return { success: true }
}

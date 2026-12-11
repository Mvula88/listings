import Link from 'next/link'
import { Flag, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getReports } from '@/lib/actions/reports'
import { reportReasons } from '@/lib/reports/reasons'
import { ReportResolve } from '@/components/moderator/report-resolve'

const reasonLabel = (target: 'property' | 'user', value: string) =>
  reportReasons[target]?.find((r) => r.value === value)?.label ?? value

export default async function ModeratorReportsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams
  const closed = show === 'closed'
  const reports = await getReports(closed ? 'closed' : 'pending')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Flag className="h-6 w-6" /> Reports
        </h1>
        <p className="text-muted-foreground">Listings and people reported by users. Deal with money-related reports first.</p>
      </div>

      <div className="flex gap-2 text-sm">
        <Link href="/moderator/reports" className={!closed ? 'font-semibold underline' : 'text-muted-foreground'}>
          Open
        </Link>
        <span className="text-muted-foreground">·</span>
        <Link href="/moderator/reports?show=closed" className={closed ? 'font-semibold underline' : 'text-muted-foreground'}>
          Closed
        </Link>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {closed ? 'No closed reports yet.' : 'No open reports. Nice.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((r) => {
            const urgent = ['asked_for_money', 'bank_details', 'not_owner'].includes(r.reason)
            return (
              <Card key={r.id} className={urgent && !closed ? 'border-red-300' : undefined}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{r.resource_type === 'property' ? 'Listing' : 'Person'}</Badge>
                    {urgent && <Badge className="bg-red-500/10 text-red-600">Possible scam</Badge>}
                    <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                  <CardTitle className="text-base">
                    {r.href ? (
                      <Link href={r.href} className="inline-flex items-center gap-1 hover:underline">
                        {r.subject} <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      r.subject
                    )}
                  </CardTitle>
                  <CardDescription>
                    {reasonLabel(r.resource_type, r.reason)} · reported by {r.reporter?.full_name || 'a user'}
                    {r.resource_type === 'user' && <> · person ID <span className="font-mono">{r.resource_id.slice(0, 8)}</span></>}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {r.description && <p className="whitespace-pre-wrap rounded-md bg-muted/50 p-3">{r.description}</p>}
                  {closed ? (
                    <p className="text-muted-foreground">
                      {r.status === 'approved' ? 'Action taken' : 'No problem found'}
                      {r.resolution_notes ? `: ${r.resolution_notes}` : ''}
                    </p>
                  ) : (
                    <ReportResolve id={r.id} />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

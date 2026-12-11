'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExternalLink, Facebook, Loader2 } from 'lucide-react'
import { postPropertyToFacebook } from '@/lib/actions/facebook'

export type FacebookPostRow = { id: string; post_id: string; automatic: boolean; created_at: string }

export function FacebookPanel({
  propertyId,
  isLive,
  posts,
}: {
  propertyId: string
  isLive: boolean
  posts: FacebookPostRow[]
}) {
  const router = useRouter()
  const [posting, setPosting] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const post = async () => {
    if (posts.length && !confirm('This listing is already on Facebook. Post it again?')) return
    setPosting(true)
    setMessage(null)
    const fb = await postPropertyToFacebook(propertyId)
    if (!fb.ok) setMessage({ ok: false, text: fb.error })
    else if ('skipped' in fb) setMessage({ ok: true, text: 'Nothing was posted.' })
    else setMessage({ ok: true, text: `Posted to Facebook.${fb.warning ? ` Note: ${fb.warning}` : ''}` })
    setPosting(false)
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Facebook className="h-5 w-5" />
          Facebook
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {posts.length === 0 ? (
          <p className="text-muted-foreground">
            {isLive
              ? 'Not posted to the Propzuri Facebook Page yet.'
              : 'Posted to the Propzuri Facebook Page automatically when you approve it.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {posts.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString()} · {p.automatic ? 'on approval' : 'by hand'}
                </span>
                <a
                  href={`https://www.facebook.com/${p.post_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline"
                >
                  View post <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
        )}

        {isLive && (
          <Button onClick={post} disabled={posting} variant="outline" className="w-full">
            {posting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Facebook className="mr-2 h-4 w-4" />}
            {posting ? 'Posting…' : posts.length ? 'Post again' : 'Post to Facebook'}
          </Button>
        )}

        {message && <p className={message.ok ? 'text-brand-700' : 'text-red-600'}>{message.text}</p>}
      </CardContent>
    </Card>
  )
}

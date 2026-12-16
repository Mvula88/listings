import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const BUCKET = 'transaction-documents'

// Deal documents (ID, FICA, bank letters) sit in a private bucket. This checks
// the viewer may see the document, then sends them to a link that works for 15 minutes.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Row-level security only returns documents of deals this user is part of
  const { data: doc } = await (supabase as any)
    .from('transaction_documents')
    .select('file_url, document_name')
    .eq('id', id)
    .maybeSingle()

  if (!doc?.file_url) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  }

  let path: string
  try {
    const parts = new URL(doc.file_url).pathname.split(`/${BUCKET}/`)
    path = decodeURIComponent(parts[1] ?? '')
  } catch {
    path = ''
  }
  if (!path) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  }

  const download = request.nextUrl.searchParams.get('download') === '1'
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 15, download ? { download: doc.document_name || true } : undefined)

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: 'Could not open this document' }, { status: 404 })
  }

  return NextResponse.redirect(data.signedUrl)
}

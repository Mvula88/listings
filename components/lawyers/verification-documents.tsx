'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle, Clock, FileText, Loader2, Upload, XCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getCountryDocumentRequirementsForOnboarding } from '@/lib/actions/lawyer-onboarding'
import { publicErrorMessage } from '@/lib/errors/public-error'

const BUCKET = 'lawyer-documents'
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
const MAX_MB = 10

interface Requirement {
  id: string | null
  document_key: string
  document_name: string
  description?: string | null
  help_text?: string | null
  is_required: boolean
}

interface UploadedDoc {
  id: string
  requirement_id: string | null
  document_key: string
  file_name: string | null
  status: string | null
  review_notes: string | null
  uploaded_at: string | null
}

// Used when no requirements are set up for the lawyer's country yet
const FALLBACK: Requirement[] = [
  {
    id: null,
    document_key: 'proof_of_admission',
    document_name: 'Proof that you are an admitted legal practitioner / conveyancer',
    description: 'For example your certificate of admission or current practising certificate.',
    is_required: true,
  },
  { id: null, document_key: 'id_document', document_name: 'ID document', is_required: true },
]

const STATUS: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: 'Waiting for review', className: 'text-amber-800 bg-amber-50 border-amber-200', icon: Clock },
  approved: { label: 'Approved', className: 'text-brand-700 bg-mint border-brand-600/30', icon: CheckCircle },
  rejected: { label: 'Not accepted: please upload again', className: 'text-red-700 bg-red-50 border-red-200', icon: XCircle },
}

/** The lawyer's verification documents: what is needed for their country, and uploads for each. */
export function VerificationDocuments() {
  const supabase = createClient() as any
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [lawyerId, setLawyerId] = useState<string | null>(null)
  const [requirements, setRequirements] = useState<Requirement[]>([])
  const [uploaded, setUploaded] = useState<UploadedDoc[]>([])
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const inputs = useRef<Record<string, HTMLInputElement | null>>({})

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return setLoading(false)
    setUserId(user.id)
    const { data: lawyer } = await supabase.from('lawyers').select('id, country_id').eq('profile_id', user.id).maybeSingle()
    if (!lawyer) return setLoading(false)
    setLawyerId(lawyer.id)
    const [{ requirements: reqs }, { data: docs }] = await Promise.all([
      lawyer.country_id ? getCountryDocumentRequirementsForOnboarding(lawyer.country_id) : Promise.resolve({ requirements: [] }),
      supabase
        .from('lawyer_documents')
        .select('id, requirement_id, document_key, file_name, status, review_notes, uploaded_at')
        .eq('lawyer_id', lawyer.id)
        .order('uploaded_at', { ascending: false }),
    ])
    setRequirements(reqs && reqs.length > 0 ? (reqs as Requirement[]) : FALLBACK)
    setUploaded(docs || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    load()
  }, [load])

  const latestFor = (key: string) => uploaded.find((d) => d.document_key === key)

  async function upload(req: Requirement, file: File) {
    if (!userId || !lawyerId) return
    if (!ACCEPTED.includes(file.type)) {
      toast.error('Upload a PDF or a photo (JPG, PNG or WEBP).')
      return
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`Files can be at most ${MAX_MB}MB.`)
      return
    }
    setBusyKey(req.document_key)
    try {
      const ext = file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[1].replace('jpeg', 'jpg')
      const path = `${userId}/${req.document_key}_${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false })
      if (uploadError) throw uploadError
      const { error: rowError } = await supabase.from('lawyer_documents').insert({
        lawyer_id: lawyerId,
        requirement_id: req.id,
        document_key: req.document_key,
        file_path: path,
        file_name: file.name.slice(0, 200),
        file_size: file.size,
        mime_type: file.type,
        status: 'pending',
      })
      if (rowError) throw rowError
      toast.success(`${req.document_name} uploaded`)
      await load()
    } catch (err) {
      toast.error(publicErrorMessage(err, "The file couldn't be uploaded. Please try again."))
    } finally {
      setBusyKey(null)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-label="Loading documents" />
      </div>
    )
  }
  if (!lawyerId) return null

  const missing = requirements.filter((r) => r.is_required && !latestFor(r.document_key)).length

  return (
    <section aria-labelledby="docs-heading">
      <h2 id="docs-heading" className="text-[19px] font-bold text-navy">Verification documents</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-graphite">
        {missing > 0
          ? `Upload ${missing === 1 ? 'the document' : `the ${missing} documents`} below so we can verify you. PDF or photo, up to ${MAX_MB}MB each.`
          : 'Thanks, we have your documents. We review them before your profile goes live.'}
      </p>
      <ul className="mt-4 space-y-3">
        {requirements.map((req) => {
          const doc = latestFor(req.document_key)
          const status = doc ? STATUS[doc.status || 'pending'] ?? STATUS.pending : null
          const Icon = status?.icon
          const busy = busyKey === req.document_key
          return (
            <li key={req.document_key} className="rounded-[12px] border border-hairline p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-charcoal">
                    {req.document_name}
                    {!req.is_required && <span className="ml-1.5 text-[13px] font-normal text-graphite">(optional)</span>}
                  </p>
                  {(req.description || req.help_text) && (
                    <p className="mt-0.5 text-[13px] text-graphite">{req.description || req.help_text}</p>
                  )}
                  {doc && status && Icon && (
                    <p className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${status.className}`}>
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                      {status.label}
                    </p>
                  )}
                  {doc?.file_name && (
                    <p className="mt-1.5 flex items-center gap-1.5 truncate text-[12px] text-graphite">
                      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {doc.file_name}
                    </p>
                  )}
                  {doc?.status === 'rejected' && doc.review_notes && (
                    <p className="mt-1.5 text-[13px] text-red-700">Reason: {doc.review_notes}</p>
                  )}
                </div>
                {doc?.status !== 'approved' && (
                  <>
                    <input
                      ref={(el) => {
                        inputs.current[req.document_key] = el
                      }}
                      type="file"
                      accept={ACCEPTED.join(',')}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        if (file) upload(req, file)
                      }}
                    />
                    <button
                      type="button"
                      disabled={busy || busyKey !== null}
                      onClick={() => inputs.current[req.document_key]?.click()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] border border-hairline px-3.5 text-[14px] font-semibold text-charcoal hover:bg-[#f4f4f4] disabled:opacity-60"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
                      {busy ? 'Uploading...' : doc ? 'Replace' : 'Upload'}
                    </button>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

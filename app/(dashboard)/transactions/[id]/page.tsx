import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getTransaction, getTransactionDocuments } from '@/lib/actions/documents'
import { buyerDocumentTypes, sellerDocumentTypes, documentTypeLabels, DocumentType } from '@/lib/types/documents'
import { DocumentUpload } from '@/components/documents/document-upload'
import { DocumentList } from '@/components/documents/document-list'
import { formatPrice } from '@/lib/utils/format'
import {
  Building,
  MapPin,
  User,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  Clock,
  ArrowLeft,
  Home,
  Ruler,
  Bath,
  BedDouble,
  AlertCircle,
} from 'lucide-react'
import { LawyerChatButton } from '@/components/lawyers/client-chat-button'
import { TransferTimeline } from '@/components/transactions/transfer-progress'

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const result = await getTransaction(id) as any

  if (result.error || !result.transaction) {
    notFound()
  }

  const transaction = result.transaction
  const userRole = result.userRole as 'buyer' | 'seller'

  const { documents } = await getTransactionDocuments(id)

  // Transfer steps posted by the conveyancers
  const { data: transferUpdates } = await (supabase as any)
    .from('transaction_updates')
    .select('id, stage, note, created_at, lawyer:lawyers(firm_name)')
    .eq('transaction_id', id)
    .order('created_at', { ascending: false })

  const property = transaction.property
  const otherParty = userRole === 'buyer' ? transaction.seller : transaction.buyer
  const myLawyer = userRole === 'buyer' ? transaction.lawyer_buyer : transaction.lawyer_seller
  const theirLawyer = userRole === 'buyer' ? transaction.lawyer_seller : transaction.lawyer_buyer
  const primaryImage = property?.property_images?.sort((a: any, b: any) => a.order_index - b.order_index)[0]

  // Calculate document completion
  const requiredDocs = userRole === 'buyer' ? buyerDocumentTypes : sellerDocumentTypes
  const myUploadedDocs = documents.filter((d: any) => d.uploaded_by === user.id)
  const myDocTypes = new Set(myUploadedDocs.map((d: any) => d.document_type))
  const completedRequired = requiredDocs.filter(type => myDocTypes.has(type)).length
  const docProgress = Math.round((completedRequired / requiredDocs.length) * 100)

  const statusStyles: Record<string, { label: string; className: string }> = {
    initiated: { label: 'Started', className: 'bg-[#f2f2f2] text-charcoal' },
    lawyers_selected: { label: 'Lawyers selected', className: 'bg-mint text-brand-700' },
    in_progress: { label: 'In progress', className: 'bg-mint text-brand-700' },
    pending_payment: { label: 'Payment due', className: 'bg-amber-50 text-amber-800' },
    completed: { label: 'Completed', className: 'bg-brand-600 text-white' },
    cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700' },
  }
  const status = statusStyles[transaction.status] ?? {
    label: String(transaction.status).replace(/_/g, ' '),
    className: 'bg-[#f2f2f2] text-charcoal',
  }

  const steps = [
    { key: 'initiated', label: 'Started', completed: true },
    { key: 'documents', label: 'Documents', completed: docProgress === 100 },
    { key: 'lawyers_selected', label: 'Lawyers', completed: ['lawyers_selected', 'in_progress', 'pending_payment', 'completed'].includes(transaction.status) },
    { key: 'in_progress', label: 'Processing', completed: ['in_progress', 'pending_payment', 'completed'].includes(transaction.status) },
    { key: 'completed', label: 'Completed', completed: transaction.status === 'completed' },
  ]

  const panel = 'rounded-[14px] border border-hairline bg-white p-4 md:p-5'
  const panelTitle = 'text-[17px] font-semibold text-charcoal'
  const secondaryButton =
    'flex h-10 w-full items-center gap-2 rounded-[10px] border border-hairline bg-white px-3 text-[14px] font-medium text-charcoal transition-colors hover:bg-[#f4f4f4]'
  const longDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-start gap-3">
        <Link
          href="/transactions"
          aria-label="Back to your deals"
          className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-charcoal hover:bg-[#f4f4f4]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-[26px] font-extrabold tracking-[-0.015em] text-navy md:text-[30px]">Deal details</h1>
          <p className="mt-1 text-[15px] text-graphite">Reference #{transaction.id.slice(0, 8).toUpperCase()}</p>
        </div>
        <span className={`mt-2 inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium ${status.className}`}>
          {status.label}
        </span>
      </header>

      {/* Progress */}
      <section aria-label="Progress" className={panel}>
        <ol className="flex items-start">
          {steps.map((step, index) => (
            <li key={step.key} className="flex flex-1 items-start last:flex-none">
              <div className="flex w-14 flex-col items-center text-center sm:w-20">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-semibold ${
                    step.completed ? 'bg-brand-600 text-white' : 'border border-hairline bg-white text-graphite'
                  }`}
                >
                  {step.completed ? <CheckCircle className="h-4 w-4" aria-hidden /> : index + 1}
                </span>
                <span className={`mt-1.5 text-[12px] ${step.completed ? 'font-medium text-charcoal' : 'text-graphite'}`}>
                  {step.label}
                  <span className="sr-only">{step.completed ? ' (done)' : ' (not yet)'}</span>
                </span>
              </div>
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className={`mt-4 h-0.5 flex-1 ${steps[index + 1].completed ? 'bg-brand-600' : 'bg-hairline'}`}
                />
              )}
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Property */}
          <section className={panel}>
            <h2 className={`${panelTitle} mb-4 flex items-center gap-2`}>
              <Home className="h-[18px] w-[18px] text-brand-600" aria-hidden />
              Property
            </h2>
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-[12px] bg-photo-empty md:h-36 md:w-48">
                {primaryImage?.url ? (
                  <Image src={primaryImage.url} alt={property?.title || 'Property'} fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Building className="h-10 w-10 text-graphite" aria-hidden />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <Link href={`/properties/${property?.id}`} className="text-[16px] font-semibold text-charcoal hover:underline">
                    {property?.title}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1 text-[13px] text-graphite">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {[property?.address_line1, property?.city, property?.province].filter(Boolean).join(', ')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 text-[14px] text-charcoal">
                  {property?.bedrooms != null && (
                    <span className="flex items-center gap-1.5">
                      <BedDouble className="h-4 w-4 text-graphite" aria-hidden />
                      {property.bedrooms} bed
                    </span>
                  )}
                  {property?.bathrooms != null && (
                    <span className="flex items-center gap-1.5">
                      <Bath className="h-4 w-4 text-graphite" aria-hidden />
                      {property.bathrooms} bath
                    </span>
                  )}
                  {property?.square_meters != null && (
                    <span className="flex items-center gap-1.5">
                      <Ruler className="h-4 w-4 text-graphite" aria-hidden />
                      {property.square_meters} m²
                    </span>
                  )}
                </div>
                <div className="border-t border-hairline pt-3">
                  <p className="text-[12px] text-graphite">Agreed price</p>
                  <p className="text-[22px] font-bold text-charcoal tabular-nums">
                    {formatPrice(transaction.agreed_price, property?.country?.currency_symbol)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Transfer progress */}
          <section className={panel}>
            <h2 className={`${panelTitle} mb-1`}>Transfer progress</h2>
            <p className="mb-4 text-[14px] text-graphite">
              {(transferUpdates || []).length > 0
                ? 'Your conveyancers post each step here. You also get a notification and an email.'
                : 'Once the conveyancers start, each step of the transfer shows here. You will get a notification and an email for every update.'}
            </p>
            <TransferTimeline updates={transferUpdates || []} />
          </section>

          {/* Documents */}
          <section className={panel}>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className={`${panelTitle} flex items-center gap-2`}>
                  <FileText className="h-[18px] w-[18px] text-brand-600" aria-hidden />
                  Documents
                </h2>
                <p className="mt-0.5 text-[14px] text-graphite">Upload and keep track of the documents for this deal.</p>
              </div>
              <DocumentUpload transactionId={transaction.id} userRole={userRole!} />
            </div>

            {/* Checklist */}
            <div className="mb-5 rounded-[12px] bg-[#fafafa] p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-[14px] font-medium text-charcoal">Your required documents</span>
                <span className="text-[13px] text-graphite">
                  {completedRequired} of {requiredDocs.length} uploaded
                </span>
              </div>
              <div
                className="mb-3 h-2 overflow-hidden rounded-full bg-hairline"
                role="progressbar"
                aria-valuenow={docProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Documents uploaded"
              >
                <div className="h-full bg-brand-600" style={{ width: `${docProgress}%` }} />
              </div>
              <ul className="grid gap-2 text-[14px] sm:grid-cols-2">
                {requiredDocs.map((type) => (
                  <li
                    key={type}
                    className={`flex items-center gap-2 ${myDocTypes.has(type) ? 'text-brand-700' : 'text-graphite'}`}
                  >
                    {myDocTypes.has(type) ? (
                      <CheckCircle className="h-4 w-4 shrink-0" aria-hidden />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                    )}
                    {documentTypeLabels[type as DocumentType]}
                    <span className="sr-only">{myDocTypes.has(type) ? ' (uploaded)' : ' (still needed)'}</span>
                  </li>
                ))}
              </ul>
            </div>

            <DocumentList documents={documents} currentUserId={user.id} userRole={userRole!} />
          </section>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {/* Other party */}
          <section className={panel}>
            <h2 className={`${panelTitle} mb-3`}>{userRole === 'buyer' ? 'Seller' : 'Buyer'}</h2>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mint">
                {otherParty?.avatar_url ? (
                  <Image src={otherParty.avatar_url} alt={otherParty.full_name} width={44} height={44} className="rounded-full" />
                ) : (
                  <User className="h-5 w-5 text-brand-600" aria-hidden />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-charcoal">{otherParty?.full_name}</p>
                <p className="text-[13px] text-graphite">{userRole === 'buyer' ? 'Property owner' : 'Buyer'}</p>
              </div>
            </div>
            <div className="space-y-2">
              {otherParty?.email && (
                <a href={`mailto:${otherParty.email}`} className={secondaryButton}>
                  <Mail className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                  <span className="truncate">{otherParty.email}</span>
                </a>
              )}
              {otherParty?.phone && (
                <a href={`tel:${otherParty.phone}`} className={secondaryButton}>
                  <Phone className="h-4 w-4 shrink-0 text-graphite" aria-hidden />
                  <span className="truncate">{otherParty.phone}</span>
                </a>
              )}
            </div>
          </section>

          {/* Deal info */}
          <section className={panel}>
            <h2 className={`${panelTitle} mb-3`}>Deal info</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-[12px] text-graphite">Payment type</dt>
                <dd className="text-[14px] font-medium capitalize text-charcoal">
                  {transaction.offer?.[0]?.payment_type?.replace('_', ' ') || 'Not specified'}
                </dd>
              </div>
              {transaction.offer?.[0]?.financing_status && (
                <div>
                  <dt className="text-[12px] text-graphite">Financing status</dt>
                  <dd className="text-[14px] font-medium capitalize text-charcoal">
                    {transaction.offer[0].financing_status.replace('_', ' ')}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[12px] text-graphite">Started</dt>
                <dd className="text-[14px] font-medium text-charcoal">{longDate(transaction.created_at)}</dd>
              </div>
              {transaction.completed_at && (
                <div>
                  <dt className="text-[12px] text-graphite">Completed</dt>
                  <dd className="text-[14px] font-medium text-brand-700">{longDate(transaction.completed_at)}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* Conveyancers */}
          <section className="rounded-[14px] border border-hairline bg-white p-4 md:p-5">
            <h2 className={`${panelTitle} mb-3`}>Conveyancers</h2>
            <div className="space-y-3">
              {[
                { label: 'Yours', lawyer: myLawyer },
                { label: userRole === 'buyer' ? "Seller's" : "Buyer's", lawyer: theirLawyer },
              ].map(({ label, lawyer }) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[12px] text-graphite">{label}</p>
                    <p className="text-[14px] font-medium text-charcoal">
                      {lawyer ? (
                        <>
                          {lawyer.firm_name}
                          {lawyer.city && <span className="font-normal text-graphite"> · {lawyer.city}</span>}
                        </>
                      ) : (
                        <span className="font-normal text-graphite">Not chosen yet</span>
                      )}
                    </p>
                  </div>
                  {lawyer && (
                    <LawyerChatButton transactionId={transaction.id} lawyerId={lawyer.id} lawyerName={lawyer.firm_name} />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Next step */}
          {transaction.status === 'initiated' && !myLawyer && (
            <section className="rounded-[14px] border border-brand-200 bg-mint p-4 md:p-5">
              <h2 className={`${panelTitle} mb-2 flex items-center gap-2`}>
                <Clock className="h-4 w-4 text-brand-600" aria-hidden />
                Next step
              </h2>
              <p className="mb-4 text-[14px] text-[#4a4a4a]">
                Upload your required documents and choose a lawyer to move the deal forward.
              </p>
              <Link
                href={`/transactions/${transaction.id}/select-lawyers`}
                className="inline-flex h-10 w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 text-[14px] font-semibold text-white hover:bg-brand-700"
              >
                Choose your lawyer
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

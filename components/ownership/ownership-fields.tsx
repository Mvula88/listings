'use client'

import { useId, useRef } from 'react'
import { FileText, ShieldCheck, Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import {
  actingAsOptions,
  authorityLabel,
  MAX_AUTHORITY_FILES,
  ownershipDocOptions,
  type ActingAs,
  type OwnershipDocType,
} from '@/lib/ownership/types'

export interface OwnershipValue {
  actingAs: ActingAs
  nameOnDocuments: string
  ownershipDocType: OwnershipDocType | ''
  idFile: File | null
  ownershipFile: File | null
  authorityFiles: File[]
  consent: boolean
}

export const emptyOwnership = (name = ''): OwnershipValue => ({
  actingAs: 'owner',
  nameOnDocuments: name,
  ownershipDocType: '',
  idFile: null,
  ownershipFile: null,
  authorityFiles: [],
  consent: false,
})

/** What is still missing, or null when the section is complete. */
export function ownershipProblem(v: OwnershipValue): string | null {
  if (!v.idFile) return 'Add a photo of your ID or passport.'
  if (!v.ownershipDocType) return 'Choose the type of ownership document.'
  if (!v.ownershipFile) return 'Add your ownership document.'
  if (v.actingAs !== 'owner' && v.authorityFiles.length === 0) {
    return `Add the ${authorityLabel[v.actingAs].title.toLowerCase()}.`
  }
  if (v.nameOnDocuments.trim().length < 3) return 'Enter the name as it appears on the ownership document.'
  if (!v.consent) return 'Please confirm the declaration under Proof of ownership.'
  return null
}

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,application/pdf'

function FilePick({
  label,
  hint,
  files,
  max = 1,
  onChange,
  disabled,
}: {
  label: string
  hint: string
  files: File[]
  max?: number
  onChange: (files: File[]) => void
  disabled?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const canAdd = files.length < max

  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-semibold text-charcoal">
        {label}
      </label>
      <p className="mt-0.5 text-[13px] text-graphite">{hint}</p>
      <div className="mt-2 space-y-2">
        {files.map((f, i) => (
          <div
            key={`${f.name}-${i}`}
            className="flex items-center gap-3 rounded-[10px] border border-hairline bg-white px-3 py-2.5"
          >
            <FileText className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-[14px] text-charcoal">{f.name}</span>
            <button
              type="button"
              onClick={() => onChange(files.filter((_, j) => j !== i))}
              disabled={disabled}
              aria-label={`Remove ${f.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full text-graphite hover:bg-[#f4f4f4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {canAdd && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] border-2 border-dashed border-[#d6d6d6] px-4 py-4 text-[14px] font-medium text-charcoal transition-colors hover:border-brand-600 hover:bg-mint/40 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" aria-hidden />
            {files.length ? 'Add another file' : 'Take a photo or choose a file'}
          </button>
        )}
        <input
          id={id}
          ref={input}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            const picked = e.target.files?.[0]
            if (picked) onChange([...files, picked].slice(-max))
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

/**
 * Proof of ownership for a listing: who is listing, their ID, one ownership document,
 * a letter of authority when selling for someone else, and a declaration.
 */
export function OwnershipFields({
  value,
  onChange,
  disabled,
}: {
  value: OwnershipValue
  onChange: (v: OwnershipValue) => void
  disabled?: boolean
}) {
  const set = (patch: Partial<OwnershipValue>) => onChange({ ...value, ...patch })
  const authority = value.actingAs !== 'owner' ? authorityLabel[value.actingAs] : null

  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-[12px] bg-mint/60 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
        <p className="text-[14px] leading-relaxed text-charcoal">
          Every listing is checked before it goes live, so buyers know they are dealing with the real owner. Only the
          Propzuri team sees these documents, and we <span className="font-semibold">delete them once the check is done</span>.
        </p>
      </div>

      {/* Who is listing */}
      <fieldset>
        <legend className="text-[14px] font-semibold text-charcoal">Who is listing this property?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {actingAsOptions.map((o) => {
            const active = value.actingAs === o.value
            return (
              <label
                key={o.value}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-[12px] border p-3.5 transition-colors',
                  active ? 'border-brand-600 bg-mint/40' : 'border-hairline hover:border-[#cfcfcf]'
                )}
              >
                <input
                  type="radio"
                  name="acting_as"
                  value={o.value}
                  checked={active}
                  disabled={disabled}
                  onChange={() =>
                    set({
                      actingAs: o.value,
                      authorityFiles: [],
                      ownershipDocType:
                        o.value === 'company' ? 'company_papers' : value.ownershipDocType === 'company_papers' ? '' : value.ownershipDocType,
                    })
                  }
                  className="mt-1 h-4 w-4 accent-brand-600"
                />
                <span>
                  <span className="block text-[14px] font-semibold text-charcoal">{o.label}</span>
                  <span className="block text-[13px] text-graphite">{o.hint}</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <FilePick
        label={value.actingAs === 'owner' ? 'Your ID or passport' : 'Your own ID or passport'}
        hint="A clear photo of the front, or a PDF. All four corners visible."
        files={value.idFile ? [value.idFile] : []}
        onChange={(f) => set({ idFile: f[0] ?? null })}
        disabled={disabled}
      />

      {/* Ownership document */}
      <fieldset>
        <legend className="text-[14px] font-semibold text-charcoal">Proof that the property is owned</legend>
        <p className="mt-0.5 text-[13px] text-graphite">Choose one. The owner&apos;s name and the erf or address must be visible.</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {ownershipDocOptions
            .filter((o) => (value.actingAs === 'company' ? true : o.value !== 'company_papers'))
            .map((o) => {
              const active = value.ownershipDocType === o.value
              return (
                <label
                  key={o.value}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-[12px] border p-3.5 transition-colors',
                    active ? 'border-brand-600 bg-mint/40' : 'border-hairline hover:border-[#cfcfcf]'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="ownership_doc_type"
                      value={o.value}
                      checked={active}
                      disabled={disabled}
                      onChange={() => set({ ownershipDocType: o.value })}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <span className="text-[14px] font-semibold text-charcoal">{o.label}</span>
                  </span>
                  <span className="mt-1 pl-6 text-[13px] text-graphite">{o.hint}</span>
                </label>
              )
            })}
        </div>
        <div className="mt-3">
          <FilePick
            label="Upload it"
            hint="A photo or PDF. A recent account is best."
            files={value.ownershipFile ? [value.ownershipFile] : []}
            onChange={(f) => set({ ownershipFile: f[0] ?? null })}
            disabled={disabled}
          />
        </div>
      </fieldset>

      {authority && (
        <FilePick
          label={authority.title}
          hint={`${authority.hint} Up to ${MAX_AUTHORITY_FILES} files.`}
          files={value.authorityFiles}
          max={MAX_AUTHORITY_FILES}
          onChange={(f) => set({ authorityFiles: f })}
          disabled={disabled}
        />
      )}

      <div>
        <label htmlFor="name_on_documents" className="block text-[14px] font-semibold text-charcoal">
          Owner&apos;s name on the document
        </label>
        <p className="mt-0.5 text-[13px] text-graphite">Exactly as it is written on the account, title deed or company papers.</p>
        <input
          id="name_on_documents"
          value={value.nameOnDocuments}
          onChange={(e) => set({ nameOnDocuments: e.target.value })}
          disabled={disabled}
          maxLength={160}
          placeholder="e.g. Tangeni N. Shilongo"
          className="mt-2 h-11 w-full rounded-[10px] border border-hairline px-3 text-[15px] text-charcoal placeholder:text-[#9a9a9a] focus:border-brand-600 focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer gap-3 rounded-[12px] border border-hairline p-4">
        <input
          type="checkbox"
          checked={value.consent}
          onChange={(e) => set({ consent: e.target.checked })}
          disabled={disabled}
          className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
        />
        <span className="text-[14px] leading-relaxed text-charcoal">
          I confirm that I own this property or have the owner&apos;s written permission to sell it, and that these
          documents are genuine. I agree that Propzuri checks them and deletes them after the check.
        </span>
      </label>
    </div>
  )
}

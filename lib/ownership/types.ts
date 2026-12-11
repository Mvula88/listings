// Proof of ownership: shared names and labels (safe to import in the browser).

export type ActingAs = 'owner' | 'on_behalf' | 'estate' | 'company'
export type OwnershipDocType = 'municipal_account' | 'title_deed' | 'company_papers'
export type DocumentKind = 'id' | 'ownership' | 'authority'
export type OwnershipStatus = 'incomplete' | 'submitted' | 'verified' | 'needs_more' | 'rejected'

export interface OwnershipDocument {
  kind: DocumentKind
  path: string
  name: string
  uploaded_at: string
}

export interface OwnershipCheck {
  id: string
  property_id: string
  seller_id: string
  acting_as: ActingAs | null
  name_on_documents: string | null
  ownership_doc_type: OwnershipDocType | null
  documents: OwnershipDocument[]
  status: OwnershipStatus
  reviewer_notes: string | null
  checks_done: Record<string, boolean> | null
  submitted_at: string | null
  reviewed_at: string | null
  documents_deleted_at: string | null
}

export const actingAsOptions: { value: ActingAs; label: string; hint: string }[] = [
  { value: 'owner', label: 'I own it', hint: 'The property is registered in my name.' },
  { value: 'on_behalf', label: 'I sell for the owner', hint: 'For example a parent, spouse or relative abroad.' },
  { value: 'estate', label: 'Deceased estate', hint: 'I am the executor of the estate.' },
  { value: 'company', label: 'A company or CC owns it', hint: 'I am a member or director.' },
]

export const ownershipDocOptions: { value: OwnershipDocType; label: string; hint: string }[] = [
  { value: 'municipal_account', label: 'Municipal account', hint: 'Rates, water or electricity account for this erf' },
  { value: 'title_deed', label: 'Title deed', hint: 'Deed of Transfer for this property' },
  { value: 'company_papers', label: 'Company or CC papers', hint: 'Only when a company or CC owns the property' },
]

/** What the extra document is, depending on who is listing */
export const authorityLabel: Record<Exclude<ActingAs, 'owner'>, { title: string; hint: string }> = {
  on_behalf: {
    title: "Owner's permission and ID",
    hint: "A signed letter from the owner saying you may sell for them, and a copy of the owner's ID.",
  },
  estate: {
    title: 'Letter of executorship',
    hint: 'The letter from the Master of the High Court appointing you as executor.',
  },
  company: {
    title: 'Proof you represent the company',
    hint: 'Founding statement or company register showing you as member or director.',
  },
}

export const statusLabel: Record<OwnershipStatus, string> = {
  incomplete: 'Proof of ownership needed',
  submitted: 'Ownership being checked',
  verified: 'Verified owner',
  needs_more: 'More needed from you',
  rejected: 'Ownership not confirmed',
}

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
export const MAX_DOC_BYTES = 4 * 1024 * 1024 // stays under the 4.5 MB request limit on Vercel
export const MAX_AUTHORITY_FILES = 2

/** What the reviewer ticks before verifying */
export const reviewChecklist: { key: string; label: string }[] = [
  { key: 'id_clear', label: 'The ID is clear and not expired' },
  { key: 'names_match', label: 'The name on the ID matches the ownership document (or the authority letter)' },
  { key: 'property_matches', label: 'The document is for this property (erf, address or town)' },
  { key: 'photos_original', label: 'The photos are not copied from another site (Google Lens)' },
  { key: 'price_sensible', label: 'The price makes sense for the area' },
]

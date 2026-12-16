// The steps of a property transfer in Namibia, in order. Conveyancers tick these off on the
// deal; buyer and seller see them as a timeline. Keys match the transaction_updates check.

export const TRANSFER_STAGES = [
  { key: 'instruction_received', label: 'Instruction received', hint: 'The conveyancer has opened the file.' },
  { key: 'fica_received', label: 'FICA documents received', hint: 'ID and proof of address from both parties.' },
  { key: 'finance_approved', label: 'Home loan approved and guarantees issued', hint: 'Skipped for cash sales.' },
  { key: 'transfer_duty_paid', label: 'Transfer duty paid', hint: 'Paid to NamRA.' },
  { key: 'rates_clearance', label: 'Rates clearance certificate obtained', hint: 'From the local authority.' },
  { key: 'documents_signed', label: 'Transfer documents signed', hint: 'Buyer and seller have signed.' },
  { key: 'lodged', label: 'Lodged at the Deeds Office', hint: 'Waiting for the Deeds Registry to examine it.' },
  { key: 'registered', label: 'Registered: ownership transferred', hint: 'The property now belongs to the buyer.' },
] as const

export type TransferStage = (typeof TRANSFER_STAGES)[number]['key']

export const STAGE_KEYS = TRANSFER_STAGES.map((s) => s.key) as TransferStage[]

export function stageLabel(key: string) {
  return TRANSFER_STAGES.find((s) => s.key === key)?.label ?? key
}

export type TransferUpdate = {
  id: string
  stage: TransferStage
  note: string | null
  created_at: string
  lawyer?: { firm_name: string | null } | null
}

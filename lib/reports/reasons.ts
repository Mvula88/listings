// Reasons people can give when reporting a listing or a person (safe for the browser).

export type ReportTarget = 'property' | 'user'

export const reportReasons: Record<ReportTarget, { value: string; label: string }[]> = {
  property: [
    { value: 'not_owner', label: "I don't think they own this property" },
    { value: 'asked_for_money', label: 'They asked for money or a deposit' },
    { value: 'fake_photos', label: 'The photos are copied or fake' },
    { value: 'wrong_details', label: 'The price or details are wrong' },
    { value: 'agent', label: 'This is an agent, not the owner' },
    { value: 'other', label: 'Something else' },
  ],
  user: [
    { value: 'asked_for_money', label: 'They asked for money or a deposit' },
    { value: 'bank_details', label: 'They asked for bank details or ID' },
    { value: 'not_owner', label: "I don't think they own the property" },
    { value: 'abusive', label: 'Rude or abusive messages' },
    { value: 'spam', label: 'Spam' },
    { value: 'other', label: 'Something else' },
  ],
}

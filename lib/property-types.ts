/** Property types a listing can have, with the labels shown to visitors. */
export const propertyTypes = [
  { value: 'house', label: 'Houses' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'townhouse', label: 'Townhouses' },
  { value: 'land', label: 'Land and plots' },
  { value: 'farm', label: 'Farms' },
  { value: 'commercial', label: 'Commercial' },
]

/** Singular names for listing titles, e.g. "House in Windhoek" */
export const propertyTypeSingular: Record<string, string> = {
  house: 'House',
  apartment: 'Flat',
  townhouse: 'Townhouse',
  land: 'Plot',
  farm: 'Farm',
  commercial: 'Commercial',
}

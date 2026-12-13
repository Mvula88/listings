// The visitor's country choice: which country's listings to show first. Stored in a cookie so
// server pages (home, browse) can filter by it. Safe to import from client and server code.

export const COUNTRY_COOKIE = 'pz_country'

export const SITE_COUNTRIES = { NA: 'Namibia', ZA: 'South Africa' } as const
export type SiteCountry = keyof typeof SITE_COUNTRIES
/** A country, or ALL for every country */
export type CountryChoice = SiteCountry | 'ALL'

export function parseCountryChoice(value: unknown): CountryChoice | null {
  return value === 'NA' || value === 'ZA' || value === 'ALL' ? value : null
}

export function isSiteCountry(value: unknown): value is SiteCountry {
  return value === 'NA' || value === 'ZA'
}

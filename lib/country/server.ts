import { cookies } from 'next/headers'
import { COUNTRY_COOKIE, isSiteCountry, parseCountryChoice, type SiteCountry } from './preference'

/** The country the visitor chose to see first, or null for all countries / no choice yet. */
export async function getChosenCountry(): Promise<SiteCountry | null> {
  const choice = parseCountryChoice((await cookies()).get(COUNTRY_COOKIE)?.value)
  return isSiteCountry(choice) ? choice : null
}

/** The countries-table id for a country code, from rows already loaded. */
export function countryIdFor(code: SiteCountry | null, countries: { id: string; code: string }[] | null | undefined) {
  if (!code) return null
  return countries?.find((c) => c.code === code)?.id ?? null
}

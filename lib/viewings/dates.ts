// Viewing date and time checks, shared by the forms and the server actions.
// Dates are plain 'YYYY-MM-DD' strings counted in Namibian time.

export const VIEWING_MAX_DAYS_AHEAD = 180
const TZ = 'Africa/Windhoek'

/** Today's date in Namibia, plus `days`, as YYYY-MM-DD. */
export function viewingDay(days = 0): string {
  const now = new Date(Date.now() + days * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** Null when the date is a real day from `earliest` days ahead up to six months ahead; otherwise why not. */
export function viewingDateProblem(date: unknown, earliest = 0): string | null {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Choose a valid date'
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) return 'Choose a valid date'
  if (date < viewingDay(earliest)) return earliest > 0 ? 'Choose a date from tomorrow onwards' : 'That date has already passed'
  if (date > viewingDay(VIEWING_MAX_DAYS_AHEAD)) return 'Choose a date within the next six months'
  return null
}

export function isViewingTime(time: unknown): time is string {
  return typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
}

/** 'Tuesday 22 December 2026' */
export function formatViewingDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return date
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
}

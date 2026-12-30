/**
 * Times a visitor can ask for: the hours in which Frank takes sessions. They do not know his calendar,
 * so nothing is booked until he confirms by email.
 */
import { SESSION_OFFERS } from '../sessions/offers.ts'

export const ZONE = 'Europe/Amsterdam'
/** Tuesday, Wednesday, Thursday. */
const DAYS = [2, 3, 4]
const HOURS = [14, 15, 16]
export const MINUTES = SESSION_OFFERS.strategy.minutes
/** Room for a reply within two working days. */
const LEAD_DAYS = 4

/** UTC time of a wall clock hour in Amsterdam, correct across summer time. */
function at(year: number, month: number, day: number, hour: number): Date {
  const guess = Date.UTC(year, month, day, hour)
  const local = Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', hourCycle: 'h23' }).format(guess))
  return new Date(guess - (local - hour) * 3_600_000)
}

export type Day = { date: string; starts: string[] }
export function times(now: Date = new Date(), count = 6): Day[] {
  const days: Day[] = []
  for (let i = LEAD_DAYS; days.length < count && i < 60; i += 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i))
    if (!DAYS.includes(d.getUTCDay())) continue
    days.push({ date: d.toISOString().slice(0, 10), starts: HOURS.map((h) => at(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h).toISOString()) })
  }
  return days
}

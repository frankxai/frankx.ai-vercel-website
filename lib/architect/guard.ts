import { createHash } from 'node:crypto'

import { createLocalLimiter } from '../local-ratelimit.ts'

export const HOURLY_PER_VISITOR = 30
export const DAILY_TOTAL = 500

export type TurnCounter = {
  incr(key: string): Promise<number>
  expire(key: string, seconds: number): Promise<unknown>
}

const allowLocally = createLocalLimiter(HOURLY_PER_VISITOR, 60 * 60_000)

/**
 * Every turn costs money, so every deployment refuses when the shared counter is
 * missing or failing. That includes previews: they call the paid model as well.
 * Only a developer's own machine counts in memory.
 */
export async function admitTurn({ counter, deployed, visitor, now = new Date(), dailyTotal = DAILY_TOTAL }: {
  counter: TurnCounter | null
  deployed: boolean
  visitor: string
  now?: Date
  dailyTotal?: number
}): Promise<'ok' | 'slow-down' | 'closed'> {
  if (!counter) {
    if (deployed) return 'closed'
    return allowLocally(visitor) ? 'ok' : 'slow-down'
  }
  const day = now.toISOString().slice(0, 10)
  const hour = now.toISOString().slice(0, 13)
  // The address is only needed to tell visitors apart, so it is stored hashed for an hour.
  const id = createHash('sha256').update(`${day}:${visitor}`).digest('hex').slice(0, 24)
  try {
    if (await count(counter, `architect:visitor:${hour}:${id}`, 60 * 60) > HOURLY_PER_VISITOR) return 'slow-down'
    if (await count(counter, `architect:day:${day}`, 2 * 24 * 60 * 60) > dailyTotal) return 'closed'
    return 'ok'
  } catch {
    return 'closed'
  }
}

async function count(counter: TurnCounter, key: string, seconds: number) {
  const total = await counter.incr(key)
  if (total === 1) await counter.expire(key, seconds)
  return total
}

/** Browsers always send Origin on a POST, so a missing one is a script. */
export function isSameOrigin(headers: Headers) {
  const origin = headers.get('origin')
  const host = headers.get('x-forwarded-host') ?? headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

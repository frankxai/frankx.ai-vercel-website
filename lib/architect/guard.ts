import { createHash } from 'node:crypto'

import { createLocalLimiter } from '../local-ratelimit.ts'

export const HOURLY_PER_VISITOR = 30
/** Model calls, not turns: a second attempt costs as much as the first. */
export const DAILY_CALLS = 100

export type TurnCounter = {
  incr(key: string): Promise<number>
  expire(key: string, seconds: number): Promise<unknown>
}

const allowLocally = createLocalLimiter(HOURLY_PER_VISITOR, 60 * 60_000)

/**
 * Every turn costs money and previews are public too, so any deployment refuses
 * when the shared counter is missing or failing. Only a local server counts in memory.
 */
export async function admitTurn({ counter, deployed, visitor, now = new Date(), dailyCalls = DAILY_CALLS }: {
  counter: TurnCounter | null
  deployed: boolean
  visitor: string
  now?: Date
  dailyCalls?: number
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
    return await countCall(counter, day, dailyCalls) ? 'ok' : 'closed'
  } catch {
    return 'closed'
  }
}

/** Asked before a second attempt, so the daily limit covers it too. */
export async function admitRetry({ counter, deployed, now = new Date(), dailyCalls = DAILY_CALLS }: {
  counter: TurnCounter | null
  deployed: boolean
  now?: Date
  dailyCalls?: number
}): Promise<boolean> {
  if (!counter) return !deployed
  try {
    return await countCall(counter, now.toISOString().slice(0, 10), dailyCalls)
  } catch {
    return false
  }
}

async function countCall(counter: TurnCounter, day: string, limit: number) {
  return await count(counter, `architect:calls:${day}`, 2 * 24 * 60 * 60) <= limit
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

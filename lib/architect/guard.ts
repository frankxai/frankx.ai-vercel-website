import { createHash } from 'node:crypto'

import { createLocalLimiter } from '../local-ratelimit.ts'

export const HOURLY_PER_VISITOR = 30
/** Model calls, not turns: a second attempt costs as much as the first. */
export const DAILY_CALLS = 100

export type TurnCounter = {
  incr(key: string): Promise<number>
  expire(key: string, seconds: number): Promise<unknown>
}

/** A website check reads several pages and writes a longer answer, so it has its own, lower limits. */
export const CHECKS_PER_VISITOR = 6
export const CHECKS_PER_SITE = 10
export const CHECKS_PER_DAY = 100

const allowCheckLocally = createLocalLimiter(CHECKS_PER_VISITOR, 60 * 60_000)
const allowSiteLocally = createLocalLimiter(CHECKS_PER_SITE, 60 * 60_000)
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
  const id = hashed(day, visitor)
  try {
    if (await count(counter, `architect:visitor:${hour}:${id}`, 60 * 60) > HOURLY_PER_VISITOR) return 'slow-down'
    return await countCall(counter, day, dailyCalls) ? 'ok' : 'closed'
  } catch {
    return 'closed'
  }
}

type SiteCheck = { counter: TurnCounter | null; deployed: boolean; site: URL; now?: Date }

/** Names with and without www are one site. */
const siteName = (site: URL) => site.hostname.replace(/^www\./, '').replace(/\.$/, '')

/** One site is read only so often, whoever asks and whichever address led there. */
export async function admitSite({ counter, deployed, site, now = new Date() }: SiteCheck): Promise<'ok' | 'slow-down' | 'closed'> {
  if (!counter) return deployed ? 'closed' : allowSiteLocally(siteName(site)) ? 'ok' : 'slow-down'
  const id = hashed(now.toISOString().slice(0, 10), siteName(site))
  try {
    return await count(counter, `architect:check:site:${now.toISOString().slice(0, 13)}:${id}`, 60 * 60) > CHECKS_PER_SITE ? 'slow-down' : 'ok'
  } catch {
    return 'closed'
  }
}

/** Also limits how often one site is read, whoever asks for it. */
export async function admitCheck({ counter, deployed, visitor, site, now = new Date() }: SiteCheck & { visitor: string }): Promise<'ok' | 'slow-down' | 'closed'> {
  if (!counter) {
    if (deployed) return 'closed'
    return allowCheckLocally(visitor) ? admitSite({ counter, deployed, site, now }) : 'slow-down'
  }
  const day = now.toISOString().slice(0, 10)
  const hour = now.toISOString().slice(0, 13)
  try {
    if (await count(counter, `architect:check:visitor:${hour}:${hashed(day, visitor)}`, 60 * 60) > CHECKS_PER_VISITOR) return 'slow-down'
    const admitted = await admitSite({ counter, deployed, site, now })
    if (admitted !== 'ok') return admitted
    if (await count(counter, `architect:check:day:${day}`, 2 * 24 * 60 * 60) > CHECKS_PER_DAY) return 'closed'
    return 'ok'
  } catch {
    return 'closed'
  }
}

/** Addresses are only needed to tell visitors apart, so they are stored hashed for an hour. */
const hashed = (day: string, value: string) => createHash('sha256').update(`${day}:${value}`).digest('hex').slice(0, 24)

/** Asked before a second attempt on the desk and before every website report, so one daily limit covers them all. */
export async function admitCall({ counter, deployed, now = new Date(), dailyCalls = DAILY_CALLS }: {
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

/** Stops reading at the limit, so a large body is never held in memory. Null means it was too large. */
export async function readBody(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return ''
  const chunks: Uint8Array[] = []
  let size = 0
  const reader = request.body.getReader()
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(part.value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

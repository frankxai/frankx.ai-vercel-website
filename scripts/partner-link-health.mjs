#!/usr/bin/env node
/**
 * Are our partner links still earning?
 *
 * A referral link older than 45 days since its last check silently turns into a plain vendor link. Between
 * 24 November 2026 and 2 January 2027 that switched off five of six live partners and nothing reported it.
 *
 *   node scripts/partner-link-health.mjs            registry dates only, no network
 *   node scripts/partner-link-health.mjs --live     also follow every issued link and the production /go/ hop
 *   options: --warn-days=10  --site=https://www.frankx.ai  --json
 *
 * Exit 1 when a partner is not earning, or its link no longer carries our referral id.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { programToRecord, SPONSOR_MAX_AGE_DAYS, sponsorDecision, toolSlug } from '../lib/tools/record.ts'

const DAY_MS = 86_400_000
const MAX_REDIRECTS = 6
const TIMEOUT_MS = 20_000
// Vendors answer these to automated clients. The link itself still worked if our id reached them.
const BOT_REFUSALS = new Set([403, 429, 503])
const USER_AGENT = 'Mozilla/5.0 (compatible; partner-link-health)'

export function daysLeft(program, now = new Date()) {
  const dates = [program.verifiedOn, program.checkedOn].map(value => Date.parse(`${value}T00:00:00Z`))
  if (dates.some(Number.isNaN)) return null
  return Math.floor((Math.min(...dates) + SPONSOR_MAX_AGE_DAYS * DAY_MS - now.getTime()) / DAY_MS)
}

export function registryHealth(programs, { now = new Date(), warnDays = 10 } = {}) {
  return programs
    .filter(program => program.useHop && program.ourLink && program.status === 'active')
    .map(program => {
      const decision = sponsorDecision(programToRecord(program), now)
      const left = daysLeft(program, now)
      const state = !decision.sponsored ? 'not-earning' : left !== null && left <= warnDays ? 'due-soon' : 'earning'
      return {
        tool: program.tool,
        slug: toolSlug(program.tool),
        ourLink: program.ourLink,
        marker: program.attributionMarker ?? null,
        sha256: program.attributionSha256 ?? null,
        state,
        daysLeft: left,
        reason: decision.reason,
      }
    })
}

/**
 * Is this our referral id, and not somebody else's? A marker is either `name=our-id`, or `name=` with the
 * SHA-256 of our id, for networks whose id we keep out of a public repository.
 */
export function carriesOurId(href, marker, sha256 = null) {
  if (!marker) return false
  const [name, ownId] = marker.split('=')
  const value = new URL(href).searchParams.get(name)
  if (!value) return false
  return sha256 ? createHash('sha256').update(value).digest('hex') === sha256 : value === ownId
}

/** Follow redirects by hand, because the referral id can sit on any hop and not only on the last one. */
export async function followIssuedLink(href, marker, { fetcher = fetch, sha256 = null } = {}) {
  let current = href
  // A vendor may set its cookie on one hop and then clean the address. Our own issued link never counts as proof.
  let seenOnRedirect = false
  for (let hop = 0; hop < MAX_REDIRECTS; hop += 1) {
    const response = await fetcher(current, {
      redirect: 'manual',
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    await response.body?.cancel?.()
    const location = response.headers.get('location')
    if (response.status >= 300 && response.status < 400 && location) {
      current = new URL(location, current).href
      seenOnRedirect ||= carriesOurId(current, marker, sha256)
      continue
    }
    const host = new URL(current).origin
    const attributed = seenOnRedirect || carriesOurId(current, marker, sha256)
    const refused = BOT_REFUSALS.has(response.status) && attributed
    if (refused) return { ok: true, detail: `reaches ${host} with the referral id; the page refused this check (HTTP ${response.status})` }
    if (!response.ok) return { ok: false, detail: `HTTP ${response.status} at ${host}` }
    if (!marker) return { ok: false, detail: 'no attributionMarker in the registry, cannot confirm the referral id' }
    return attributed
      ? { ok: true, detail: `lands on ${host} with the referral id` }
      : { ok: false, detail: `lands on ${host} without the referral id` }
  }
  return { ok: false, detail: `more than ${MAX_REDIRECTS} redirects` }
}

async function productionHop(site, row) {
  const response = await fetch(`${site}/go/${row.slug}`, {
    redirect: 'manual',
    // Opt out of the click log, so a health check never counts as a reader.
    headers: { 'user-agent': USER_AGENT, dnt: '1', 'sec-gpc': '1' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const location = response.headers.get('location')
  return { ok: location === row.ourLink, detail: location === row.ourLink ? 'sends the referral link' : `sends ${location}` }
}

const settle = promise => promise.catch(error => ({ ok: false, detail: error.message }))

async function main(argv) {
  const option = name => argv.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3)
  const warnDays = Number(option('warn-days') ?? 10)
  if (!Number.isFinite(warnDays) || warnDays < 0) throw new Error('--warn-days must be a positive number')
  const site = option('site') ?? 'https://www.frankx.ai'
  const file = fileURLToPath(new URL('../data/affiliate/programs.json', import.meta.url))
  const rows = registryHealth(JSON.parse(readFileSync(file, 'utf8')).programs, { warnDays })

  const results = argv.includes('--live')
    ? await Promise.all(rows.map(async row => {
        const [issued, production] = await Promise.all([
          settle(followIssuedLink(row.ourLink, row.marker, { sha256: row.sha256 })),
          settle(productionHop(site, row)),
        ])
        return { ...row, issued, production }
      }))
    : rows

  if (argv.includes('--json')) {
    console.log(JSON.stringify(results, null, 2))
  } else {
    for (const row of results) {
      const age = row.daysLeft === null ? 'no check date' : row.daysLeft < 0 ? `${-row.daysLeft} days overdue` : `${row.daysLeft} days left`
      console.log(`${row.state.padEnd(12)} ${row.tool.padEnd(12)} ${age}`)
      if (row.issued) console.log(`${' '.repeat(13)}link: ${row.issued.detail}\n${' '.repeat(13)}live /go/${row.slug}: ${row.production.detail}`)
    }
  }
  const failed = results.some(row => row.state === 'not-earning' || row.issued?.ok === false || row.production?.ok === false)
  process.exitCode = failed ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2))
}

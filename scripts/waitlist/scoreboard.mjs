#!/usr/bin/env node
// Operator-only waitlist scoreboard, read straight from KV with a read-only token.
//   KV_REST_API_URL=... KV_REST_API_READ_ONLY_TOKEN=... node scripts/waitlist/scoreboard.mjs [productId] [--json]
// The daily workflow no longer runs this script: it calls /api/waitlist/scoreboard,
// which withholds detail below the product's public count threshold. This script is
// for local operator runs and writes to $GITHUB_STEP_SUMMARY only when run that way.
import { appendFileSync } from 'node:fs'
import { readStoreResponse, ScoreboardStoreError, tally, toMarkdown } from './scoreboard-core.mjs'

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
// Read-only token only: a writable one is never used, so this script cannot change the list.
const token = process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN
const productId = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'starlight-academy-operator-lab'

if (!url || !token) {
  console.error(
    'scoreboard: KV_REST_API_URL (or UPSTASH_REDIS_REST_URL) and KV_REST_API_READ_ONLY_TOKEN (or UPSTASH_REDIS_REST_READ_ONLY_TOKEN) are required. Nothing was read.',
  )
  process.exit(2)
}

let read
try {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['hgetall', `waitlist:${productId}:signals`]),
    signal: AbortSignal.timeout(10_000),
  })
  read = await readStoreResponse(res)
} catch (error) {
  const detail = error instanceof ScoreboardStoreError ? error.message : error instanceof Error ? error.name : 'unknown'
  console.error(`scoreboard: ${detail}. No numbers reported.`)
  process.exit(1)
}
const { signals, skipped } = read
if (skipped) console.error(`scoreboard: skipped ${skipped} malformed stored row(s).`)
const t = tally(signals)

const md = toMarkdown(productId, t, { skipped })
if (process.argv.includes('--json')) console.log(JSON.stringify(t, null, 2))
else console.log(md)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n')

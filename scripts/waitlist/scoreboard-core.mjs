// Pure tallies for the waitlist scoreboard. No I/O, so it is tested without Redis.
//
// Signup visitors control `source` and `utm_*`, and the report is published to a
// public repo's Actions log and run summary. Visitor-controlled labels therefore
// go through `label()` first: this filters characters rather than matching known
// values, so only short plain labels (letters, digits, spaces, underscores, dots,
// slashes, hashes, plus and hyphen, starting with a letter or digit) are kept;
// URLs, email shapes and markdown syntax are rejected, and anything else is
// grouped as `other`. `cell()` is the render-time escape for the remaining text:
// control characters and newlines collapse, email shapes are redacted, and HTML,
// markdown and URL syntax are broken so nothing renders as a live link or formatting.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g
const CONTROL_RE = /[\u0000-\u001f\u007f\u2028\u2029]+/g
const SAFE_LABEL_RE = /^[A-Za-z0-9][A-Za-z0-9 _.#+/-]{0,63}$/

/** Fixed-message error for untrusted store replies; never embeds store data. */
export class ScoreboardStoreError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ScoreboardStoreError'
  }
}

/** Groups any visitor-controlled value outside the plain-label allowlist as `other`. */
export function label(value) {
  const s = String(value ?? '')
    .replace(CONTROL_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64)
  if (!s) return 'unknown'
  if (
    s.includes('//') ||
    s.includes('@') ||
    s.includes('::') ||
    /(?:^|[^A-Za-z0-9])www\./i.test(s) ||
    !SAFE_LABEL_RE.test(s)
  ) {
    return 'other'
  }
  return s
}

export function cell(value, max = 120) {
  const text = String(value ?? '')
    .replace(CONTROL_RE, ' ')
    .replace(EMAIL_RE, '[redacted]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[/g, '&#91;')
    .replace(/\]/g, '&#93;')
    .replace(/!/g, '&#33;')
    .replace(/`/g, '&#96;')
    .replace(/\*/g, '&#42;')
    .replace(/_/g, '&#95;')
    .replace(/~/g, '&#126;')
    .replace(/@/g, '&#64;&#8203;')
    .replace(/:\/\//g, ':&#8203;//')
    .replace(/www\./gi, 'www&#8203;.')
    .replace(/\|/g, '\\|')
}

const SOURCE_LABEL = (value) => {
  const s = typeof value === 'string' ? value.trim() : ''
  if (!s) return 'unknown'
  if (s === 'starlightintelligence.academy' || s.startsWith('starlightintelligence.academy/')) return 'academy'
  if (s === '/community' || s.startsWith('/community/') || s.startsWith('/community?')) return 'frankx.ai/community'
  const clean = s.split(/[?#]/)[0]
  return clean.startsWith('/') ? 'frankx.ai' + clean : clean
}

const bump = (map, k) => map.set(k, (map.get(k) ?? 0) + 1)

/**
 * Counts real signals only: no estimates, no projections. Test addresses (`+waitlist-test@`,
 * `@example.com`) are counted separately so they never inflate the number Frank reads.
 */
export function tally(signals, { now = new Date() } = {}) {
  const real = []
  let tests = 0
  for (const s of signals) {
    if (/\+waitlist-test@|@example\.(com|org)$/i.test(s.email ?? '')) tests++
    else real.push(s)
  }
  const by = { day: new Map(), source: new Map(), campaign: new Map(), priceBand: new Map(), urgency: new Map() }
  for (const s of real) {
    bump(by.day, label(String(s.createdAt ?? '').slice(0, 10) || 'unknown'))
    bump(by.source, label(SOURCE_LABEL(s.source)))
    bump(by.campaign, label(s.utm?.utm_source ? `${s.utm.utm_source}/${s.utm.utm_campaign ?? '-'}` : 'none'))
    bump(by.priceBand, label(s.priceBand ?? 'not answered'))
    bump(by.urgency, label(s.urgency ?? 'not answered'))
  }
  const cutoff = new Date(now.getTime() - 7 * 864e5).toISOString()
  const sorted = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
  return {
    generatedAt: now.toISOString(),
    total: real.length,
    last7Days: real.filter((s) => String(s.createdAt ?? '') >= cutoff).length,
    testSignalsExcluded: tests,
    paidIntent: real.filter((s) => ['100-299', '300-999', 'over-1000', 'company-pays'].includes(s.priceBand)).length,
    startNow: real.filter((s) => s.urgency === 'now').length,
    day: [...by.day.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
    source: sorted(by.source),
    campaign: sorted(by.campaign),
    priceBand: sorted(by.priceBand),
    urgency: sorted(by.urgency),
  }
}

export function toMarkdown(productId, t, { skipped = 0 } = {}) {
  const table = (title, rows) =>
    `### ${title}\n\n| ${title} | Signups |\n| --- | ---: |\n` +
    rows.map(([k, v]) => `| ${cell(k)} | ${Number(v) || 0} |`).join('\n') +
    '\n'
  return [
    `## Waitlist scoreboard: ${cell(productId, 64)}`,
    '',
    `Read from KV at ${cell(t.generatedAt, 40)}. Real signups only; ${Number(t.testSignalsExcluded) || 0} test signal(s) excluded.`,
    '',
    `| Metric | Value |\n| --- | ---: |\n| Total signups | ${Number(t.total) || 0} |\n| Last 7 days | ${Number(t.last7Days) || 0} |\n| Price band EUR 100 or more, or company pays | ${Number(t.paidIntent) || 0} |\n| Would start now | ${Number(t.startNow) || 0} |\n| Skipped malformed rows | ${Number(skipped) || 0} |`,
    '',
    table('Source', t.source),
    table('Campaign (utm_source/utm_campaign)', t.campaign),
    table('Price band', t.priceBand),
    table('Urgency', t.urgency),
    table('Day', t.day),
  ].join('\n')
}

/** Public summary below the product's public count threshold: no counts or bands. */
export function withheldMarkdown(productId, threshold) {
  const limit = Number(threshold)
  const of = Number.isFinite(limit) && limit > 0 ? ` of ${limit} signups` : ''
  return [
    `## Waitlist scoreboard: ${cell(productId, 64)}`,
    '',
    `Detailed counts are withheld until this product reaches its public count threshold${of}.`,
  ].join('\n')
}

const optionalString = (v) => v === undefined || v === null || typeof v === 'string'

const isStringMap = (v) =>
  v === undefined ||
  v === null ||
  (typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'string'))

const isSignal = (s) =>
  s !== null &&
  typeof s === 'object' &&
  !Array.isArray(s) &&
  typeof s.email === 'string' &&
  s.email.trim().length > 0 &&
  optionalString(s.source) &&
  optionalString(s.createdAt) &&
  optionalString(s.priceBand) &&
  optionalString(s.urgency) &&
  isStringMap(s.utm)

/** Parses stored rows; a malformed one is skipped and counted so one bad row cannot stop the report. */
export function parseSignals(values) {
  const signals = []
  let skipped = 0
  for (const v of values) {
    try {
      const s = typeof v === 'string' ? JSON.parse(v) : null
      if (isSignal(s)) signals.push(s)
      else skipped++
    } catch {
      skipped++
    }
  }
  return { signals, skipped }
}

/**
 * Extracts stored values from an Upstash hgetall envelope. Throws a fixed-message
 * ScoreboardStoreError on any reply that cannot be trusted, so neither the route
 * nor the CLI can mistake an outage for zero signups.
 */
export function extractStoredValues(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ScoreboardStoreError('store replied with an unexpected envelope')
  }
  if ('error' in body && body.error) {
    throw new ScoreboardStoreError('store refused the read')
  }
  if (!('result' in body)) {
    throw new ScoreboardStoreError('store reply had no result')
  }
  const raw = body.result
  if (raw === null || raw === undefined) return []
  if (Array.isArray(raw)) {
    if (raw.length % 2 !== 0) throw new ScoreboardStoreError('store result had an odd-length array')
    return raw.filter((_, index) => index % 2 === 1)
  }
  if (typeof raw === 'object') return Object.values(raw)
  throw new ScoreboardStoreError('store result had an unexpected shape')
}

export function readStoreReply(body) {
  const values = extractStoredValues(body)
  const { signals, skipped } = parseSignals(values)
  if (values.length > 0 && signals.length === 0) {
    throw new ScoreboardStoreError('every stored row was malformed')
  }
  return { values, signals, skipped }
}

export async function readStoreResponse(res) {
  if (!res || typeof res.ok !== 'boolean' || !res.ok) {
    const status = res && Number.isInteger(res.status) ? res.status : 'unknown'
    throw new ScoreboardStoreError(`store answered HTTP ${status}`)
  }
  let body
  try {
    body = await res.json()
  } catch {
    throw new ScoreboardStoreError('store replied with non-JSON')
  }
  return readStoreReply(body)
}

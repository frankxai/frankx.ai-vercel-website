// Pure tallies for the waitlist scoreboard. No I/O, so it is tested without Redis.
//
// Signup visitors control `source` and `utm_*`, and the report is published to a
// public repo's Actions log and run summary. Every rendered value therefore goes
// through `cell()`: control characters and newlines collapse (so a value can never
// spoof a workflow command on its own line), email shapes are redacted, markdown
// and HTML syntax are escaped, and length is capped.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g
const CONTROL_RE = /[\u0000-\u001f\u007f\u2028\u2029]+/g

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
    .replace(/\|/g, '\\|')
    .replace(/`/g, '&#96;')
    .replace(/\[/g, '&#91;')
    .replace(/\]/g, '&#93;')
    .replace(/!/g, '&#33;')
}

const SOURCE_LABEL = (s) => {
  if (!s) return 'unknown'
  if (s.startsWith('starlightintelligence.academy')) return 'academy'
  if (s.startsWith('/community')) return 'frankx.ai/community'
  return s.startsWith('/') ? 'frankx.ai' + s : s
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
    bump(by.day, String(s.createdAt ?? '').slice(0, 10) || 'unknown')
    bump(by.source, SOURCE_LABEL(s.source))
    bump(by.campaign, s.utm?.utm_source ? `${s.utm.utm_source}/${s.utm.utm_campaign ?? '-'}` : 'none')
    bump(by.priceBand, s.priceBand ?? 'not answered')
    bump(by.urgency, s.urgency ?? 'not answered')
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

/** Parses stored rows; a malformed one is skipped and counted so one bad row cannot stop the report. */
export function parseSignals(values) {
  const signals = []
  let skipped = 0
  for (const v of values) {
    try {
      const s = typeof v === 'string' ? JSON.parse(v) : null
      if (s && typeof s === 'object') signals.push(s)
      else skipped++
    } catch {
      skipped++
    }
  }
  return { signals, skipped }
}

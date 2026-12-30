/**
 * Manifest gate. Runs in CI on every manifest, so a site cannot ship an AX
 * surface that says nothing an agent can use.
 *
 * Severity contract:
 *   error  — blocks merge. The artifact would be useless or false.
 *   warn   — ships, but is a measured revenue or trust leak.
 *   info   — a deliberate trade-off worth recording.
 */

const SLOP = /\b(revolutionary|game[- ]changing|unleash|seamless(ly)?|cutting[- ]edge|world[- ]class|best[- ]in[- ]class|empower(ing)?|elevate your|supercharge|10x your)\b/i

export const ERROR = 'error'
export const WARN = 'warn'
export const INFO = 'info'

export function validateManifest(m, { file = m?.id } = {}) {
  const findings = []
  const err = (rule, msg) => findings.push({ level: ERROR, rule, msg })
  const warn = (rule, msg) => findings.push({ level: WARN, rule, msg })
  const info = (rule, msg) => findings.push({ level: INFO, rule, msg })

  if (!m || typeof m !== 'object') return { file, findings: [{ level: ERROR, rule: 'parse', msg: 'not an object' }], ok: false }

  for (const f of ['id', 'canonical', 'name', 'oneLiner', 'audience', 'status', 'pricing', 'answer']) {
    if (!m[f]) err('required', `missing required field: ${f}`)
  }
  if (m.canonical && !/^https:\/\/[^/]+\/?$/.test(m.canonical)) {
    err('canonical', 'canonical must be an https origin, e.g. https://example.com')
  }
  // An unlisted status silently becomes "PreOrder" in JSON-LD and "no checkout"
  // in llms.txt. Unknown values are what let a parked site advertise offers.
  const STATUSES = ['live', 'waitlist', 'prelaunch', 'development', 'paused', 'parked', 'retired']
  if (m.status && !STATUSES.includes(m.status)) {
    err('status', `unknown status "${m.status}"; use one of ${STATUSES.join(', ')}`)
  }
  if (m.oneLiner) {
    if (m.oneLiner.length > 220) err('oneLiner', `oneLiner is ${m.oneLiner.length} chars; agents quote it whole, cap at 220`)
    if (SLOP.test(m.oneLiner)) err('slop', `oneLiner contains stock marketing language: ${m.oneLiner.match(SLOP)[0]}`)
    if (!/[.!?]$/.test(m.oneLiner.trim())) warn('oneLiner', 'oneLiner does not end in a sentence stop; it will be concatenated badly by summarisers')
  }

  const a = m.answer || {}
  if (a.what && a.what.length < 40) err('answer.what', 'answer.what is too short for an agent to ground a claim on')
  if (a.who && a.who.length < 20) err('answer.who', 'answer.who does not identify an audience')
  if (Array.isArray(a.start) && a.start.length === 0) err('answer.start', 'no start steps; an agent cannot tell a buyer what to do next')
  if (a.what && SLOP.test(a.what)) warn('slop', 'answer.what contains stock marketing language')

  const p = m.pricing || {}
  if (!p.model) err('pricing.model', 'pricing.model is required — silence on price is what makes an agent punt to "contact sales"')
  if (p.model === 'paid' || p.model === 'freemium') {
    const plans = Array.isArray(p.plans) ? p.plans : []
    const priced = plans.filter((x) => x.price != null)
    const anyPrice = p.fromPrice != null || priced.length > 0
    if (!anyPrice) err('pricing.none-stated', 'model is paid but no price is stated anywhere; AR-READ-11 cannot be met')
    // One null-price plan satisfies anyPrice yet renders an empty price table, so
    // the agent sees a "## Price" heading and nothing under it. That is the letter
    // of AX-R2 without its content.
    if (plans.length && !priced.length) {
      err('pricing.plan-unpriced', 'every plan has a null price; the price section renders empty and the agent has nothing to quote')
    }
    if (p.freeTier && !plans.some((x) => x.price === 0)) {
      err('pricing.freeTier', 'pricing.freeTier is true but no plan is priced at 0; the site would advertise a tier that does not exist')
    }
    if (!p.currency) warn('pricing.currency', 'no currency stated')
    else if (!['EUR', 'USD', 'GBP'].includes(p.currency)) {
      err('pricing.currency-code', `unknown currency "${p.currency}"; the renderer cannot symbolise it, so prices ship as bare numbers`)
    }
    for (const plan of plans) {
      if (plan.price == null) warn('pricing.plan', `plan "${plan.name}" has no price; it will render as "Quoted", which reads as a hedge`)
      if (plan.currency && !['EUR', 'USD', 'GBP'].includes(plan.currency)) {
        err('pricing.currency-code', `plan "${plan.name}" declares unknown currency "${plan.currency}"`)
      }
      if (!plan.limits && !plan.includes?.length) warn('pricing.limits', `plan "${plan.name}" states no limits; limits are what an agent compares on`)
    }
  }
  if (p.model === 'quote' && m.status === 'live') {
    warn('pricing.quote-live', 'live surface with no published price: agents rate "contact sales" answers 1.4x more hedged')
  }

  const ag = m.agent || {}
  const act = ag.mcp || ag.cli || ag.openapi
  if (act) {
    if (ag.mcp && !ag.actions?.length) err('act.empty', 'MCP endpoint declared with no actions listed')
    if (!ag.auth) err('act.auth', 'agent.auth must be stated (none | byok | oauth | account)')
  } else if (m.status === 'live' && (p.model === 'paid' || p.model === 'freemium')) {
    warn('act.missing', 'a paid live surface with no MCP server or CLI: an agent can read it but cannot buy or use it (AR-ACT-10)')
  }

  for (const f of m.faq || []) {
    if (f.a && f.a.length < 40) warn('faq.short', `FAQ answer too short to ground: "${f.q}"`)
  }

  const surfaceHrefs = Object.values(m.surfaces || {}).filter(Boolean)
  const linkHrefs = (m.links || []).map((l) => l.href)
  for (const s of surfaceHrefs) {
    if (!linkHrefs.some((h) => h === s || h.startsWith(s))) {
      info('links.orphan-surface', `surface ${s} is not listed in links[]; llms.txt will not point at it`)
    }
  }
  const hasLinks = (m.links || []).length > 0
  const hasStart = Array.isArray(a.start) && a.start.length > 0
  if (!hasLinks && !hasStart) err('links.empty', 'no links and no start steps; llms.txt points at nothing')
  else if (!hasLinks) warn('links.empty', 'no links[]; a single-page site is fine, but the agent gets no index beyond the homepage')

  if (m.policy?.training === 'search-only') {
    info('policy.training', `training crawlers blocked (${'GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider, Applebot-Extended, meta-externalagent, cohere-ai, Amazonbot'}); search and user fetchers stay open — deliberate`)
  }
  if (m.status === 'parked') {
    warn('status.parked', 'a parked surface still competes with the canonical brand entity in agent answers; redirect or noindex it')
  }

  const errors = findings.filter((f) => f.level === ERROR).length
  const warns = findings.filter((f) => f.level === WARN).length
  const infos = findings.filter((f) => f.level === INFO).length
  // Score is a rough readiness proxy used for ranking manifests in the gate output.
  const score = Math.max(0, 100 - errors * 25 - warns * 5 - infos)
  return { file, findings, ok: errors === 0, errors, warns, infos, score }
}

export function formatFindings(results) {
  const lines = []
  for (const r of results) {
    lines.push(`${r.ok ? 'PASS' : 'FAIL'}  ${r.file}  (${r.score}/100, ${r.errors}e ${r.warns}w ${r.infos}i)`)
    for (const f of r.findings) {
      const mark = f.level === ERROR ? 'x' : f.level === WARN ? '!' : 'i'
      lines.push(`   ${mark} [${f.rule}] ${f.msg}`)
    }
  }
  return lines.join('\n')
}

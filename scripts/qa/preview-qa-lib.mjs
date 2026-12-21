// Pure verdict logic for scripts/qa/preview-qa.mjs, kept free of I/O so it is unit-tested.

export const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844, mobile: true, deviceScaleFactor: 2 },
  { name: 'desktop', width: 1280, height: 800, mobile: false, deviceScaleFactor: 1 },
]

export const DEFAULT_ROUTES = ['/', '/music', '/about', '/newsletter', '/work', '/learn', '/affiliates', '/tools']

// Text that only appears when Next.js rendered an error boundary or a not-found page.
const ERROR_MARKERS = ['Application error: a client-side exception', 'Internal Server Error', 'This page could not be found']

// Runs inside the page. Returns plain data only, so CDP can serialise it.
// A root overflow-x clip hides horizontal scroll but still cuts content off, so
// scrollWidth alone misses the classic phone bug. An element past the right edge
// counts as a defect unless the overhang is deliberate:
//   - it sits in an absolute/fixed layer (background glows, menus),
//   - it or an ancestor is aria-hidden or animated (marquee tracks),
//   - an ancestor scrolls horizontally (carousels), or
//   - an inset ancestor narrower than the viewport crops it (image crops, cards).
// A full-width clipping wrapper is treated like the page root: measured on frankx
// PR 1382, page wrappers with overflow-x-clip hid cards cut 72px off at 390px.
export const PAGE_PROBE = `(() => {
  const vw = document.documentElement.clientWidth
  const deliberate = (el) => {
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (s.position === 'absolute' || s.position === 'fixed') return true
      if (p.getAttribute('aria-hidden') === 'true' || s.animationName !== 'none') return true
      if (p === el) continue
      if (['auto', 'scroll'].includes(s.overflowX)) return true
      const box = p.getBoundingClientRect()
      if (['hidden', 'clip'].includes(s.overflowX) && box.right <= vw + 1 && box.width < vw - 1) return true
    }
    return false
  }
  const offenders = []
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0 || r.right <= vw + 1) continue
    const s = getComputedStyle(el)
    if (s.visibility === 'hidden' || s.display === 'none') continue
    if (deliberate(el)) continue
    offenders.push({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 80), right: Math.round(r.right) })
    if (offenders.length >= 10) break
  }
  return {
    title: document.title,
    viewportWidth: vw,
    scrollWidth: document.documentElement.scrollWidth,
    h1Count: document.querySelectorAll('h1').length,
    bodyText: document.body.innerText.slice(0, 4000),
    offenders,
  }
})()`

/**
 * Turn one route x viewport observation into a list of failures (empty = pass).
 * @param {{status:number|null, probe:object|null, consoleErrors:string[], navError?:string}} obs
 */
export function judge(obs) {
  const failures = []
  if (obs.navError) return [`navigation failed: ${obs.navError}`]
  if (obs.status === null) failures.push('no document response seen')
  else if (obs.status >= 400) failures.push(`HTTP ${obs.status}`)
  const p = obs.probe
  if (!p) return [...failures, 'page probe returned nothing']
  if (!p.title || !p.title.trim()) failures.push('empty <title>')
  if (p.h1Count === 0) failures.push('no <h1>')
  const marker = ERROR_MARKERS.find((m) => p.bodyText.includes(m))
  if (marker) failures.push(`error page text: "${marker}"`)
  if (p.scrollWidth > p.viewportWidth + 1) failures.push(`horizontal scroll: ${p.scrollWidth}px content in ${p.viewportWidth}px viewport`)
  if (p.offenders.length) failures.push(`${p.offenders.length} unclipped element(s) past the right edge, first <${p.offenders[0].tag}> at ${p.offenders[0].right}px`)
  const real = obs.consoleErrors.filter((e) => !/favicon|vercel\.live|_vercel\/insights|speed-insights/i.test(e))
  if (real.length) failures.push(`${real.length} console error(s): ${real[0].slice(0, 160)}`)
  return failures
}

/** Build the Markdown summary posted to the job summary / PR comment. */
export function summarize(baseUrl, results) {
  const failed = results.filter((r) => r.failures.length)
  const lines = [
    `### Preview QA: ${failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`}`,
    '',
    `Target: ${baseUrl.replace(/[?#].*$/, '')}`,
    '',
    '| Route | Viewport | Result |',
    '|---|---|---|',
    ...results.map((r) => `| \`${r.route}\` | ${r.viewport} | ${r.failures.length ? r.failures.join('; ') : 'pass'} |`),
  ]
  return lines.join('\n')
}

// The only hosts that may receive the Vercel bypass secret: production and this
// team's single-label deployment hosts. Anchored so no extra label or dot slips in.
const ALLOWED_HOST = /^(?:(?:www\.)?frankx\.ai|[a-z0-9-]+-starlight-intelligence\.vercel\.app)$/

/** True when the URL is https, carries no credentials, and its host is allowlisted. */
export function isAllowedTarget(raw) {
  let u
  try {
    u = new URL(raw)
  } catch {
    return false
  }
  return u.protocol === 'https:' && !u.username && !u.password && !u.port && ALLOWED_HOST.test(u.hostname)
}

/** Join a base URL and a route without dropping a share-token query. */
export function routeUrl(baseUrl, route) {
  const u = new URL(baseUrl)
  u.pathname = route
  u.hash = ''
  return u.toString()
}

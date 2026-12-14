// Automated accessibility gate for the key public routes.
//
// Runs axe-core (WCAG 2.0/2.1 A and AA rules) in headless Chrome against a
// production build served by "next start", at a desktop and a phone viewport.
// Any violation with impact "serious" or "critical" fails the run, unless it is
// listed in scripts/qa/a11y-axe-baseline.json with an owner issue; that file can
// only shrink (a listed rule that no longer fires fails the run too, so a fix
// must also delete its entry).
//
// Determinism: pages load with prefers-reduced-motion: reduce, wait for
// network idle, scroll once top to bottom so in-view reveals settle, wait for
// web fonts, then finish every running Web Animation, so axe never measures
// colour contrast halfway through an entrance fade.
//
// Output: x = blocking, ~ = serious/critical but baselined, - = minor/moderate.
// Usage: pnpm run build && pnpm run test:a11y
//   A11Y_ORIGIN=https://www.frankx.ai pnpm run test:a11y   (read-only audit of production)
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import puppeteer from 'puppeteer'
import { startNextServer, stopManagedProcess } from '../tests/helpers/managed-next-process.mjs'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

export const ROUTES = ['/', '/about', '/blog', '/music', '/ai-architect']
export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000, isMobile: false, hasTouch: false },
  { name: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
]
export const BLOCKING_IMPACTS = new Set(['serious', 'critical'])
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

const external = process.env.A11Y_ORIGIN
if (external) {
  const url = new URL(external)
  assert.ok(url.protocol === 'https:' && ['www.frankx.ai', 'frankx.ai'].includes(url.hostname),
    'A11Y_ORIGIN may only point at the public frankx.ai origin')
}
const port = Number(process.env.A11Y_PORT || 4340)
const origin = external || `http://127.0.0.1:${port}`
const output = resolve(process.env.RUNNER_TEMP || tmpdir(), 'a11y-axe')
const baseline = JSON.parse(readFileSync(new URL('./a11y-axe-baseline.json', import.meta.url), 'utf8'))
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

// Pure so it can be unit-tested: which findings block, and which baseline
// entries are stale.
export function evaluate(findings, allowed) {
  const key = (f) => `${f.route} ${f.viewport} ${f.rule}`
  const allowedKeys = new Map(allowed.map((entry) => [key(entry), entry]))
  const blocking = findings.filter((f) => BLOCKING_IMPACTS.has(f.impact) && !allowedKeys.has(key(f)))
  const seen = new Set(findings.filter((f) => BLOCKING_IMPACTS.has(f.impact)).map(key))
  const stale = allowed.filter((entry) => !seen.has(key(entry)))
  return { blocking, stale }
}

async function waitForServer(server) {
  const deadline = Date.now() + 90_000
  for (;;) {
    try {
      const response = await fetch(origin + '/', { signal: AbortSignal.timeout(5_000), cache: 'no-store' })
      if (response.ok) return
    } catch { /* still booting */ }
    assert.ok(Date.now() < deadline, 'next start did not answer within 90s')
    assert.ok(!server || server.exitCode === null, 'next start exited early')
    await pause(1_000)
  }
}

async function audit(browser, route, viewport) {
  const context = await browser.createBrowserContext()
  try {
    const page = await context.newPage()
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 })
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    // One retry for navigation-level failures only (a cold server can miss the
    // first networkidle window). Findings are never retried.
    let response
    try {
      response = await page.goto(origin + route, { waitUntil: 'networkidle2', timeout: 90_000 })
    } catch (error) {
      console.warn('navigation retry ' + route + ' [' + viewport.name + ']: ' + error.message)
      response = await page.goto(origin + route, { waitUntil: 'networkidle2', timeout: 90_000 })
    }
    assert.equal(response?.status(), 200, `${route} answered ${response?.status()}`)
    // Scroll the whole page once so in-view reveals (framer whileInView, GSAP
    // ScrollTrigger) settle into their final state; axe skips opacity:0 content,
    // so without this pass anything below the fold would go unchecked.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8))
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y)
        await new Promise((done) => setTimeout(done, 60))
      }
      window.scrollTo(0, 0)
    })
    await pause(1_000)
    await page.evaluate(async () => {
      await document.fonts.ready
      for (const animation of document.getAnimations()) {
        try { animation.finish() } catch { /* infinite animations cannot finish */ }
      }
    })
    await pause(500)
    await page.addScriptTag({ content: axeSource })
    const result = await page.evaluate(async (tags) => {
      // eslint-disable-next-line no-undef
      const run = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })
      return run.violations.map((v) => ({
        rule: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl,
        nodes: v.nodes.slice(0, 60).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(0, 3).join(' ') })),
        count: v.nodes.length,
      }))
    }, AXE_TAGS)
    return result.map((v) => ({ route, viewport: viewport.name, ...v }))
  } finally {
    await context.close()
  }
}

async function main() {
  await mkdir(output, { recursive: true })
  let server
  let browser
  const logs = []
  const report = { origin, at: new Date().toISOString(), tags: AXE_TAGS, routes: ROUTES, findings: [] }
  try {
    if (!external) {
      server = startNextServer({ cwd: process.cwd(), port })
      server.stdout.on('data', (d) => logs.push(d.toString()))
      server.stderr.on('data', (d) => logs.push(d.toString()))
    }
    await waitForServer(server)
    // Warm every audited route over plain HTTP first, so the browser pass never
    // races a cold render.
    for (const route of ROUTES) await fetch(origin + route, { signal: AbortSignal.timeout(60_000), cache: 'no-store' }).then((r) => r.arrayBuffer()).catch(() => {})
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] })
    for (const route of ROUTES) {
      for (const viewport of VIEWPORTS) {
        report.findings.push(...await audit(browser, route, viewport))
      }
    }
    const { blocking, stale } = evaluate(report.findings, baseline.allowed)
    report.blocking = blocking
    report.stale = stale
    for (const f of report.findings) {
      console.log(`${blocking.includes(f) ? 'x' : BLOCKING_IMPACTS.has(f.impact) ? '~' : '-'} ${f.route} [${f.viewport}] ${f.impact} ${f.rule} x${f.count}: ${f.help}`)
      if (blocking.includes(f)) for (const n of f.nodes.slice(0, 3)) console.log(`    ${n.target}`)
    }
    console.log(`axe: ${report.findings.length} rule violations, ${blocking.length} blocking, ${stale.length} stale baseline entries`)
    assert.equal(stale.length, 0, `Baseline entries no longer fire; delete them: ${stale.map((s) => `${s.route} ${s.viewport} ${s.rule}`).join(', ')}`)
    assert.equal(blocking.length, 0, 'Serious or critical accessibility violations (see list above)')
    report.result = 'pass'
  } catch (error) {
    console.error(String(error?.stack || error))
    report.result = 'fail'
    report.error = String(error?.stack || error)
    throw error
  } finally {
    await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2))
    if (logs.length) await writeFile(resolve(output, 'server.log'), logs.join(''))
    try { await browser?.close() } finally { if (server) await stopManagedProcess(server) }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main()

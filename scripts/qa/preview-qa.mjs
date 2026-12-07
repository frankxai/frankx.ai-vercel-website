#!/usr/bin/env node
// Preview QA: checks a deployed frankx.ai preview at phone and desktop width.
//
// The browser runs on Cloudflare Browser Run (CDP over WebSocket), so this needs no
// local Chromium and no npm dependencies: it works on a RAM-starved laptop and on a
// stock GitHub runner alike. It reports per route x viewport: HTTP status, title, h1,
// Next.js error text, horizontal scroll, unclipped elements past the right edge, and
// console errors, and saves a screenshot of each.
//
// Usage:
//   node scripts/qa/preview-qa.mjs <preview-url> [--routes /,/music] [--out dir]
// Env (one browser source is required):
//   CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID  Cloudflare Browser Run (preferred)
//   PREVIEW_QA_BROWSER_MODULE  path to a puppeteer ESM entry; launches a runner-local
//                              Chromium instead (CI fallback when no Cloudflare secret)
//   VERCEL_AUTOMATION_BYPASS_SECRET  optional; opens SSO-protected previews
// Exit: 0 all pass, 1 a check failed, 2 the run could not start.

import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DEFAULT_ROUTES, PAGE_PROBE, VIEWPORTS, isAllowedTarget, judge, routeUrl, summarize } from './preview-qa-lib.mjs'

const NAV_TIMEOUT_MS = 45_000
const SETTLE_MS = 1_500

function parseArgs(argv) {
  const opts = { url: null, routes: DEFAULT_ROUTES, out: resolve(process.env.RUNNER_TEMP || '.', 'preview-qa') }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--routes') opts.routes = argv[++i].split(',').map((r) => r.trim()).filter(Boolean)
    else if (argv[i] === '--out') opts.out = resolve(argv[++i])
    else if (!opts.url) opts.url = argv[i]
  }
  return opts
}

function fail(message) {
  console.error(`preview-qa: ${message}`)
  process.exit(2)
}

// Minimal CDP client: one socket, flat sessions, promise per command id.
class Cdp {
  static open(endpoint, token) {
    return new Promise((done, reject) => {
      const ws = new WebSocket(endpoint, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      const cdp = new Cdp(ws)
      ws.addEventListener('open', () => done(cdp), { once: true })
      ws.addEventListener('error', (e) => reject(new Error(`CDP socket error: ${e.message || 'connect failed'}`)), { once: true })
    })
  }

  constructor(ws) {
    this.ws = ws
    this.nextId = 1
    this.pending = new Map()
    this.listeners = new Set()
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString())
      if (msg.id && this.pending.has(msg.id)) {
        const { done, reject } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        msg.error ? reject(new Error(`${msg.error.message} (${msg.error.code})`)) : done(msg.result)
      } else if (msg.method) {
        for (const fn of this.listeners) fn(msg)
      }
    })
  }

  send(method, params = {}, sessionId) {
    const id = this.nextId++
    return new Promise((done, reject) => {
      this.pending.set(id, { done, reject })
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    })
  }

  on(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  close() {
    this.ws.close()
  }
}

// The bypass secret goes only to requests whose host is exactly the target host.
// A page-wide extra header would hand it to every third-party script and image.
async function attachBypass(cdp, sessionId, targetHost, bypass) {
  cdp.on((msg) => {
    if (msg.sessionId !== sessionId || msg.method !== 'Fetch.requestPaused') return
    const { requestId, request } = msg.params
    let host = ''
    try {
      host = new URL(request.url).hostname
    } catch {}
    const params = { requestId }
    if (host === targetHost) {
      const headers = Object.entries(request.headers).map(([name, value]) => ({ name, value }))
      params.headers = [...headers, { name: 'x-vercel-protection-bypass', value: bypass }, { name: 'x-vercel-set-bypass-cookie', value: 'true' }]
    }
    cdp.send('Fetch.continueRequest', params, sessionId).catch(() => {})
  })
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] }, sessionId)
}

async function checkOne(cdp, sessionId, url, viewport) {
  const consoleErrors = []
  let status = null
  let loaded
  const loadedP = new Promise((done) => (loaded = done))
  const off = cdp.on((msg) => {
    if (msg.sessionId !== sessionId) return
    if (msg.method === 'Network.responseReceived' && msg.params.type === 'Document') status = msg.params.response.status
    if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text)
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '))
    if (msg.method === 'Page.loadEventFired') loaded()
  })
  try {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: viewport.deviceScaleFactor, mobile: viewport.mobile }, sessionId)
    const nav = await cdp.send('Page.navigate', { url }, sessionId)
    if (nav.errorText) return { status, probe: null, consoleErrors, navError: nav.errorText }
    const timedOut = await Promise.race([loadedP.then(() => false), new Promise((d) => setTimeout(() => d(true), NAV_TIMEOUT_MS))])
    if (timedOut) return { status, probe: null, consoleErrors, navError: `load event not fired in ${NAV_TIMEOUT_MS / 1000}s` }
    await new Promise((d) => setTimeout(d, SETTLE_MS))
    const res = await cdp.send('Runtime.evaluate', { expression: PAGE_PROBE, returnByValue: true }, sessionId)
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId)
    return { status, probe: res.result?.value ?? null, consoleErrors, screenshot: shot.data }
  } finally {
    off()
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (!opts.url) fail('pass the preview URL as the first argument')
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim()
  const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim()
  const browserModule = process.env.PREVIEW_QA_BROWSER_MODULE?.trim()
  if (!(token && account) && !browserModule) fail('set CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID, or PREVIEW_QA_BROWSER_MODULE')
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() || ''
  if (bypass && !isAllowedTarget(opts.url)) fail('refusing to send the Vercel bypass secret to a host outside the frankx allowlist')
  await mkdir(opts.out, { recursive: true })

  let cdp
  let localBrowser = null
  try {
    if (token && account) {
      cdp = await Cdp.open(`wss://api.cloudflare.com/client/v4/accounts/${account}/browser-run/devtools/browser`, token)
    } else {
      const { default: puppeteer } = await import(pathToFileURL(browserModule).href)
      localBrowser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] })
      cdp = await Cdp.open(localBrowser.wsEndpoint(), null)
    }
  } catch (error) {
    await localBrowser?.close()
    fail(error.message)
  }

  const results = []
  try {
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
    await Promise.all(['Page.enable', 'Network.enable', 'Runtime.enable'].map((m) => cdp.send(m, {}, sessionId)))
    if (bypass) await attachBypass(cdp, sessionId, new URL(opts.url).hostname, bypass)
    for (const route of opts.routes) {
      for (const viewport of VIEWPORTS) {
        const obs = await checkOne(cdp, sessionId, routeUrl(opts.url, route), viewport).catch((e) => ({ status: null, probe: null, consoleErrors: [], navError: e.message }))
        const failures = judge(obs)
        const file = `${route === '/' ? 'home' : route.replace(/^\//, '').replace(/[^a-z0-9-]+/gi, '_')}-${viewport.name}.png`
        if (obs.screenshot) await writeFile(join(opts.out, file), Buffer.from(obs.screenshot, 'base64'))
        results.push({ route, viewport: `${viewport.name} ${viewport.width}px`, status: obs.status, failures, offenders: obs.probe?.offenders ?? [], screenshot: obs.screenshot ? file : null })
        console.log(`${failures.length ? 'FAIL' : 'pass'}  ${route}  ${viewport.name}${failures.length ? `  ${failures.join('; ')}` : ''}`)
      }
    }
    await cdp.send('Target.closeTarget', { targetId }).catch(() => {})
  } finally {
    cdp.close()
    await localBrowser?.close()
  }

  const markdown = summarize(opts.url, results)
  await writeFile(join(opts.out, 'report.json'), JSON.stringify({ target: opts.url.replace(/[?#].*$/, ''), at: new Date().toISOString(), results }, null, 2))
  await writeFile(join(opts.out, 'summary.md'), markdown + '\n')
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, markdown + '\n', { flag: 'a' })
  console.log(`\nreport: ${join(opts.out, 'report.json')}`)
  process.exit(results.some((r) => r.failures.length) ? 1 : 0)
}

main().catch((error) => fail(error.stack || String(error)))

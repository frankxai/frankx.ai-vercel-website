import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync, spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import puppeteer from 'puppeteer'
import { enumerateRoutes } from '../../lib/route-enumeration.mjs'

assert.equal(process.env.GITHUB_ACTIONS, 'true', 'Use the connected browser for local interactive QA; this disposable runner belongs to CI.')
const origin = 'http://127.0.0.1:4328'
const output = resolve(process.env.RUNNER_TEMP, 'search-journey')
await mkdir(output, { recursive: true })
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const manifest = { revision, reviewedHead: process.env.REVIEWED_HEAD_SHA || revision, environment: 'CI production build, not live production', at: new Date().toISOString(), captures: [], checks: [] }
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '4328'], { stdio: ['ignore', 'pipe', 'pipe'] })
const logs = []
server.stdout.on('data', x => logs.push(x.toString()))
server.stderr.on('data', x => logs.push(x.toString()))
let browser
const routes = ['/resources/seo-aeo', '/resources/seo-aeo/workflow', '/resources/seo-aeo/semrush-mcp', '/blog/seo-aeo-optimization-acos', '/blog/aeo-knowledge-graph-2026', '/blog/aeo-playbook-get-cited-by-ai-2026']
const catalog = enumerateRoutes()
const pause = ms => new Promise(done => setTimeout(done, ms))
try {
  const deadline = Date.now() + 60000
  for (;;) {
    try { if ((await fetch(origin + routes[0], { signal: AbortSignal.timeout(5000) })).ok) break } catch { /* bounded server startup */ }
    assert.ok(Date.now() < deadline && server.exitCode === null, 'Search QA server failed to start')
    await pause(500)
  }
  browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] })
  const fallbackContext = await browser.createBrowserContext()
  const fallbackPage = await fallbackContext.newPage()
  await fallbackPage.setJavaScriptEnabled(false)
  await fallbackPage.goto(origin + routes[0], { waitUntil: 'networkidle2' })
  assert.ok(await fallbackPage.$eval('#prepare-brief fieldset', element => element.disabled), 'SSR form fails closed without JavaScript')
  assert.ok(await fallbackPage.$$eval('#prepare-brief input, #prepare-brief textarea, #prepare-brief button[type=submit]', elements => elements.length > 5 && elements.every(element => element.matches(':disabled'))), 'No named field or submit control is active without JavaScript')
  assert.ok(await fallbackPage.$('noscript a[href="/downloads/seo-aeo/content-brief.md"]'), 'Offline template remains available')
  const fallbackRequests = []
  fallbackPage.on('request', request => fallbackRequests.push(request.url()))
  await fallbackPage.click('#search-evidence')
  await fallbackPage.keyboard.type('search-fixture-secret-marker')
  await fallbackPage.keyboard.press('Enter')
  await fallbackPage.click('#prepare-brief button[type=submit]')
  assert.equal(await fallbackPage.$eval('#search-evidence', element => element.value), '', 'Disabled controls reject ordinary input')
  assert.equal(fallbackPage.url(), origin + routes[0], 'Disabled form cannot navigate')
  assert.ok(fallbackRequests.every(url => !url.includes('search-fixture-secret-marker')), 'No-JavaScript interaction sends no evidence')
  manifest.checks.push({ noJavaScript: 'disabled form and downloadable alternative verified' })
  await fallbackContext.close()
  for (const width of [1440, 768, 390, 375]) {
    const context = await browser.createBrowserContext()
    const page = await context.newPage()
    await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 })
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: width <= 390 ? 'reduce' : 'no-preference' }])
    for (const path of (width === 768 || width === 375 ? [routes[0]] : routes)) {
      await page.setCacheEnabled(false)
      const response = await page.goto(origin + path, { waitUntil: 'networkidle2', timeout: 60000 })
      assert.equal(response.status(), 200, path)
      await page.evaluate(() => document.fonts.ready)
      const state = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name=description]')?.content,
        canonical: document.querySelector('link[rel=canonical]')?.href,
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        headings: document.querySelectorAll('h1').length,
        heading: document.querySelector('h1')?.textContent,
        fonts: [...document.querySelectorAll('h1, main p, main input')].slice(0, 8).map(x => ({ text: x.textContent?.slice(0, 60), family: getComputedStyle(x).fontFamily, size: getComputedStyle(x).fontSize })),
      }))
      assert.equal(state.canonical, 'https://www.frankx.ai' + path, `${path}: child canonical`)
      assert.equal(state.headings, 1, `${path}: one page heading`)
      assert.ok(state.scrollWidth <= state.width + 1, `${path}: horizontal reflow`)
      if (path.includes('/blog/')) {
        await page.waitForFunction(() => document.body.textContent.includes('Correction, 27 October 2026'))
        const indexed = catalog.find(entry => entry.href === path)
        assert.equal(indexed?.title, state.heading.trim(), `${path}: discovery title matches corrected article`)
        assert.equal(indexed?.description, state.description, `${path}: discovery description matches corrected article`)
      }
      const bytes = await page.screenshot({ fullPage: true })
      const name = `${path.slice(1).replaceAll('/', '-')}-${width}.png`
      await writeFile(resolve(output, name), bytes)
      manifest.captures.push({ path, width, height: 1000, reducedMotion: width <= 390, file: name, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), state })
    }

    const transmitted = []
    const commercialRequests = []
    page.on('request', request => {
      const url = new URL(request.url())
      if (url.pathname === '/go/dataforseo' || url.hostname === 'try.dataforseo.com') commercialRequests.push(url.hostname)
    })
    page.on('request', request => { if ((request.url() + (request.postData() || '')).includes('search-fixture-secret-marker')) transmitted.push(request.url()) })
    await page.goto(origin + routes[0], { waitUntil: 'networkidle2' })
    await page.waitForSelector('#search-lab fieldset:not([disabled])')
    assert.match(await page.$eval('#lab-mode', el => el.textContent), /Invented/)
    assert.match(await page.$eval('#lab-result', el => el.textContent), /2 matched/)
    await page.waitForFunction(() => document.querySelector('main header img')?.naturalWidth > 0, { timeout: 15000 })
    const dockWidth = await page.$eval('[aria-label="Music player"]', el => el.getBoundingClientRect().width)
    assert.ok(dockWidth <= 52, 'Search lab starts with the compact music control')
    const disclosure = await page.evaluate(() => {
      const link = document.querySelector('a[href="/go/dataforseo"]')
      const note = document.querySelector('#dataforseo-disclosure')
      if (!link && !note) return 'inactive'
      return link?.rel.includes('sponsored') && note?.getBoundingClientRect().height > 0 &&
        note.getBoundingClientRect().bottom <= link.getBoundingClientRect().top + 1 ? 'before link' : 'invalid'
    })
    assert.notEqual(disclosure, 'invalid')
    await page.click('#search-lab button[aria-pressed="false"]')
    await page.waitForFunction(() => document.querySelector('#lab-0-0').value === '')
    await page.type('#lab-ref-0', 'search-fixture-secret-marker')
    await page.type('#lab-0-0', '0')
    await page.type('#lab-1-0', '27')
    await page.waitForFunction(() => document.querySelector('#lab-result').textContent.includes('1 matched'))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.click('#search-lab button[aria-pressed="false"]')
    await page.waitForFunction(() => document.querySelector('#lab-0-0').value === '180')
    const labName = 'keyword-lab-' + width + '.png'
    const labBytes = await (await page.$('#search-lab')).screenshot()
    await writeFile(resolve(output, labName), labBytes)
    manifest.captures.push({ path: routes[0], width, file: labName, sha256: createHash('sha256').update(labBytes).digest('hex') })
    manifest.checks.push({ width, lab: 'practice and manual modes, zero and blank, isolation, image loaded', disclosure })
    await page.focus('#citation-answer summary')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#citation-answer[open]')
    assert.ok(await page.$eval('#citation-answer p', el => el.getBoundingClientRect().height > 0))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const citationName = 'citation-check-' + width + '.png'
    const citationBytes = await (await page.$('#citation-check')).screenshot()
    await writeFile(resolve(output, citationName), citationBytes)
    manifest.captures.push({ path: routes[0], width, file: citationName, sha256: createHash('sha256').update(citationBytes).digest('hex') })
    manifest.checks.push({ width, citationExercise: 'keyboard reveal and reflow verified' })
    await page.type('#search-page', 'https://example.test/guide')
    await page.type('#search-market', 'Netherlands, English')
    await page.type('#search-task', 'Complete a synthetic setup exercise')
    await page.type('#search-evidence', 'search-fixture-secret-marker. Synthetic fixture; no real account data.')
    await page.type('#search-scope', 'Draft one page; no external changes')
    await page.focus('#search-page')
    for (const id of ['search-market', 'search-task', 'search-evidence', 'search-scope']) {
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.id), id, 'Keyboard field order')
    }
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.type), 'submit')
    assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) >= 2), 'Visible keyboard focus')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#search-brief-output')
    const brief = await page.$eval('#search-brief-output', element => element.value)
    assert.ok(brief.includes('https://example.test/guide') && brief.includes('search-fixture-secret-marker'))
    assert.ok(brief.includes('Publication: not authorized'))
    const client = await page.createCDPSession()
    const downloadPath = resolve(output, `downloads-${width}`)
    await mkdir(downloadPath, { recursive: true })
    await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath, browserContextId: context.id })
    async function clickButton(label) {
      for (const button of await page.$$('button')) {
        if ((await button.evaluate(element => element.textContent)).trim() === label) { await button.click(); return }
      }
      throw new Error(`Missing button: ${label}`)
    }
    await page.click('#lab-save')
    const recordPath = resolve(downloadPath, 'synthetic-search-decision.json')
    let saved
    for (let retry = 0; retry < 30; retry++) {
      try { saved = JSON.parse(await readFile(recordPath, 'utf8')); break } catch { await pause(100) }
    }
    assert.equal(saved?.kind, 'synthetic_exercise')
    assert.equal(saved?.matched.length, 2)
    assert.equal(saved?.publicationAuthorized, false)
    await clickButton('Download brief')
    let downloaded
    for (let retry = 0; retry < 30; retry++) {
      // Chrome may expose an empty or partial file before the download completes.
      try {
        downloaded = await readFile(resolve(downloadPath, 'website-improvement-brief.md'), 'utf8')
        if (downloaded === brief) break
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      await pause(100)
    }
    assert.equal(downloaded, brief, 'Generated file matches reviewed brief')
    await clickButton('Copy brief')
    await page.waitForFunction(() => /copied|selected/.test(document.querySelector('#prepare-brief [role=status]').textContent))
    await page.click('button[type=reset]')
    assert.equal(await page.$('#search-brief-output'), null)
    assert.equal(await page.$eval('#search-page', x => x.value), '')
    assert.deepEqual(commercialRequests, [], 'No automatic visit to the affiliate destination')
    assert.equal(transmitted.length, 0, 'Field values stay out of request bodies')
    manifest.checks.push({ width, dockWidth, commercialRequests: commercialRequests.length, keyboardOrderAndFocus: 'pass', brief: 'pass', generatedDownload: 'pass', copyOrFallback: 'pass', reset: 'pass', fieldTransmission: 'none observed' })
    if (width <= 390) {
      const height = width === 390 ? 844 : 812
      const phone = await context.newPage()
      await phone.setViewport({ width, height, deviceScaleFactor: 1, hasTouch: true, isMobile: true })
      await phone.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
      await phone.goto(origin + routes[0], { waitUntil: 'networkidle2' })
      await phone.waitForSelector('#search-lab fieldset:not([disabled])')
      assert.equal(await phone.evaluate(() => innerWidth), width, 'Device width viewport')
      assert.ok(await phone.evaluate(() => navigator.maxTouchPoints > 0 && document.documentElement.scrollWidth <= innerWidth + 1))
      await phone.tap('a[href="#keyword-comparison"]')
      await phone.waitForFunction(() => location.hash === '#keyword-comparison')
      const modeButton = '#search-lab button[aria-pressed="false"]'
      await phone.$eval(modeButton, el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await phone.tap(modeButton)
      await phone.waitForFunction(() => document.querySelector('#lab-0-0').value === '')
      await phone.tap(modeButton)
      await phone.waitForFunction(() => document.querySelector('#lab-0-0').value === '180')
      await phone.$eval('#estimates-caption', el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await phone.evaluate(() => window.scrollBy({ top: -88, behavior: 'instant' }))
      const file = 'touch-chart-' + width + '.png'
      const bytes = await phone.screenshot()
      await writeFile(resolve(output, file), bytes)
      manifest.captures.push({ path: routes[0], width, height, file, sha256: createHash('sha256').update(bytes).digest('hex') })
      manifest.checks.push({ width, height, touch: 'hero jump and both mode buttons', viewport: 'mobile emulation' })
      await phone.close()
    }
    await context.close()
  }
  for (const file of ['content-brief.md', 'evidence-record.json', 'measurement-log.csv', 'experiment-protocol.md']) {
    const response = await fetch(`${origin}/downloads/seo-aeo/${file}`)
    assert.equal(response.status, 200)
    const body = await response.text()
    assert.ok(body.length > 100)
    if (file.endsWith('.json')) assert.equal(JSON.parse(body).metrics.estimatedVolume, null)
    manifest.checks.push({ download: file, status: 200 })
  }
  for (const slug of ['search-page-decision', 'compare-keyword-exports', 'audit-ai-citations', 'review-affiliate-placement']) {
    const response = await fetch(origin + '/skills/' + slug + '/SKILL.md')
    assert.equal(response.status, 200)
    assert.ok((await response.text()).includes('name: ' + slug))
    manifest.checks.push({ skill: slug, status: 200 })
  }
  await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2))
} finally {
  await writeFile(resolve(output, 'server.log'), logs.join(''))
  await browser?.close()
  server.kill('SIGTERM')
}

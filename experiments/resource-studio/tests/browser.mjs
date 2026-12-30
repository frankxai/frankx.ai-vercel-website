/**
 * Drives the built site in Chromium: layout, keyboard, both tools, downloads, events, no-script.
 *   node --experimental-strip-types tests/browser.mjs [folder for screenshots]
 */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

import { ROOT } from '../scripts/shared.mjs'
import { startSite } from './harness.mjs'

const { chromium } = createRequire(import.meta.url)('playwright')
const shots = process.argv[2] && resolve(process.argv[2])
if (shots) mkdirSync(shots, { recursive: true })
const PATHS = { home: '/', 'commitment-check': '/commitment-check', 'where-to-run': '/where-to-run', advisory: '/advisory', mentorship: '/mentorship', experience: '/experience' }
const pnpm = resolve(ROOT, 'node_modules/.pnpm')
const axeDir = existsSync(pnpm) && readdirSync(pnpm).filter((d) => d.startsWith('axe-core@')).at(-1)
const axe = axeDir ? readFileSync(resolve(pnpm, axeDir, 'node_modules/axe-core/axe.min.js'), 'utf8') : null

const site = await startSite()
const browser = await chromium.launch()
const headers = { 'cf-access-jwt-assertion': await site.sign() }
const results = []
const check = async (name, run) => {
  try {
    await run()
    results.push([true, name])
  } catch (e) {
    results.push([false, `${name}\n    ${String(e.message).split('\n').slice(0, 6).join('\n    ')}`])
  }
}
const open = async (path, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: headers, reducedMotion: 'reduce', ...options })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(site.base + path, { waitUntil: 'networkidle' })
  return { page, context, errors }
}

try {
  await Promise.all(
    [320, 375, 768, 1440].flatMap((width) =>
      Object.entries(PATHS).map(([name, path]) =>
        check(`${name} at ${width}`, async () => {
          const { page, context, errors } = await open(path, { viewport: { width, height: width < 700 ? 812 : 900 } })
          assert.deepEqual(errors, [])
          const seen = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
            small: [...document.querySelectorAll('.rs a, .rs button, .rs summary, .rs input:not([type=radio], [type=checkbox])')]
              .filter((e) => e.checkVisibility() && !e.closest('p, figcaption, dd, .rs-pack-end') && !e.matches('.rs-skip, .rs-text-link, .rs-amount input') && e.getBoundingClientRect().height < 44)
              .map((e) => e.textContent.trim().slice(0, 40)),
            type: Math.min(...[...document.querySelectorAll('.rs p, .rs li, .rs a, .rs button, .rs dd')].filter((e) => e.checkVisibility()).map((e) => parseFloat(getComputedStyle(e).fontSize))),
          }))
          assert.ok(seen.overflow <= 0, `scrolls sideways by ${seen.overflow}px`)
          assert.equal(seen.broken, 0)
          assert.deepEqual(seen.small, [])
          const struck = await page.evaluate(() => {
            const hits = new Set()
            for (const svg of document.querySelectorAll('.rs-threads')) {
              const at = svg.getBoundingClientRect()
              const words = []
              const walk = document.createTreeWalker(svg.parentElement, NodeFilter.SHOW_TEXT)
              while (walk.nextNode()) {
                const r = document.createRange()
                r.selectNodeContents(walk.currentNode)
                for (const b of r.getClientRects()) if (b.width > 1) words.push([b, walk.currentNode.data])
              }
              for (const path of svg.querySelectorAll('path'))
                for (let d = 0; d < path.getTotalLength(); d += 4) {
                  const p = path.getPointAtLength(d)
                  for (const [b, text] of words)
                    if (p.x + at.x > b.left && p.x + at.x < b.right && p.y + at.y > b.top + 4 && p.y + at.y < b.bottom - 4) hits.add(text)
                }
            }
            return [...hits]
          })
          assert.deepEqual(struck, [], 'a thread strikes through text')
          const adrift = await page.evaluate(() => {
            const middles = [...document.querySelectorAll('[data-thread-from]')].flatMap((e) => [...e.getClientRects()].map((r) => r.top + r.height / 2))
            return [...document.querySelectorAll('.rs-threads path')].filter((p) => {
              const y = p.getPointAtLength(0).y + p.ownerSVGElement.getBoundingClientRect().top
              return !middles.some((m) => Math.abs(m - y) < 3)
            }).length
          })
          assert.equal(adrift, 0, 'threads start on their line')
          assert.ok(seen.type >= 14, `smallest text ${seen.type}px`)
          if (axe && width !== 768) {
            await page.evaluate(axe)
            const found = await page.evaluate(async () => (await globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3).join(' ')}`))
            assert.deepEqual(found, [])
          }
          if (shots && width !== 320) {
            // Bring lazy images in before the full-page picture.
            await page.evaluate(async () => {
              for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => undefined) }
            })
          }
          if (shots && width !== 320) await page.screenshot({ path: resolve(shots, `${name}-${width}.jpg`), type: 'jpeg', quality: 72, fullPage: true })
          await context.close()
        }),
      ),
    ),
  )

  await check('Commitment check: examples, own text, download and events', async () => {
    const { page, context } = await open('/commitment-check')
    const sent = []
    page.on('request', (r) => r.url().endsWith('/api/event') && sent.push(r.postData()))
    assert.match(await page.locator('.rs-verdict').innerText(), /^2 lines/)
    assert.equal(await page.locator('.rs-threads path').count(), 6)
    await page.getByRole('button', { name: 'Draft that holds up' }).press('Enter')
    assert.match(await page.locator('.rs-verdict').innerText(), /No mismatch found/)
    await page.getByRole('button', { name: 'Check my own draft' }).click()
    await page.getByLabel('Your meeting notes').fill('Priya will send SECRET-4711 by 3 June.')
    await page.getByLabel(/The AI’s answer/).fill('COMMITMENTS\n- Owner: Priya | Action: send it | Deadline: 3 June | Quote: "Priya will send SECRET-4711 by 3 June"\n\nMESSAGE\nPriya sends it on 5 June for €900.')
    await page.getByRole('button', { name: 'Check it' }).click()
    assert.match(await page.locator('.rs-findings').innerText(), /€900.*not in that note|also says/s)
    await page.getByRole('button', { name: 'Draft that holds up' }).click()
    await page.getByRole('button', { name: 'Check my own draft' }).click()
    assert.match(await page.getByLabel('Your meeting notes').inputValue(), /SECRET-4711/, 'own text survives a look at an example')
    await page.getByRole('button', { name: 'Check it' }).click()
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download the result' }).click()])
    assert.match(readFileSync(await file.path(), 'utf8'), /Check this/)
    await page.waitForTimeout(150)
    assert.ok(sent.length >= 3)
    assert.doesNotMatch(sent.join(' '), /SECRET|Priya|900/)
    await context.close()
  })

  await check('Where to run: keyboard answers change the decision and the memo', async () => {
    const { page, context } = await open('/where-to-run')
    assert.match(await page.locator('.rs-choice').innerText(), /agreed region/)
    await page.getByRole('radio', { name: 'Personal or client data' }).focus()
    await page.keyboard.press('ArrowRight')
    assert.match(await page.locator('.rs-choice').innerText(), /Nothing fits yet/)
    assert.match(await page.locator('.rs-next').innerText(), /30 real examples/)
    await page.getByLabel('API bill a month').fill('')
    assert.match(await page.getByText('Fill in all four amounts').innerText(), /compare/)
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download the memo' }).click()])
    assert.match(readFileSync(await file.path(), 'utf8'), /Data we may not share/)
    await context.close()
  })

  await check('A result travels from a tool to the offer page and into the request', async () => {
    const { page, context, errors } = await open('/where-to-run')
    const sent = []
    page.on('request', (r) => r.url().endsWith('/api/event') && sent.push(JSON.parse(r.postData()).name))
    await page.locator('.rs-invite').getByRole('link').click()
    await page.waitForURL('**/advisory')
    assert.match(await page.locator('.rs-attached').innerText(), /Where to run it:/)
    await page.locator('.rs-sell .rs-button').click()
    assert.ok(await page.locator('#request').isVisible())
    await page.getByLabel(/The decision/).fill('Build or buy a quoting assistant? SECRET-4711')
    // Chromium has no mail app here, so read the draft the button hands over.
    const cdp = await context.newCDPSession(page)
    await cdp.send('Page.enable')
    const asked = new Promise((done) => cdp.on('Page.frameRequestedNavigation', (e) => done(e.url)))
    await page.getByRole('button', { name: 'Open it as an email' }).click()
    const draft = decodeURIComponent(await asked)
    assert.match(draft, /^mailto:frank@frankx\.ai\?subject=Private AI Strategy: 45-minute session/)
    assert.match(draft, /SECRET-4711[\s\S]*Where to run it:/)
    await page.getByRole('button', { name: 'Leave this out' }).click()
    assert.equal(await page.locator('.rs-attached').count(), 0)
    assert.deepEqual([...new Set(sent)], ['resource_offer_opened', 'offer_viewed', 'booking_started'])
    assert.deepEqual(errors, [])
    await context.close()
  })

  await check('The free tool is on the first screen, and the price comes after it and before the request', async () => {
    for (const [path, viewport] of [['/advisory', { width: 1440, height: 900 }], ['/mentorship', { width: 1440, height: 900 }], ['/advisory', { width: 375, height: 812 }], ['/mentorship', { width: 375, height: 812 }]]) {
      const { page, context } = await open(path, { viewport })
      const wanted = ['.rs-sell .rs-button', '.rs-buy strong', '.rs-byline', viewport.width > 700 ? '.rs-letter li:last-child' : '.rs-letter h2']
      const at = await page.evaluate((all) => Object.fromEntries(all.map((s) => [s, document.querySelector(s).getBoundingClientRect().bottom])), wanted)
      for (const s of wanted)
        assert.ok(at[s] <= viewport.height, `${path} at ${viewport.width}: ${s} ends at ${Math.round(at[s])}`)
      const price = path === '/advisory' ? '€300' : '€200'
      assert.ok(!(await page.locator('.rs-header').innerText()).includes(price), `${path}: no price in the first header`)
      assert.ok((await page.locator('#request').innerText()).includes(price), `${path}: the request states the price`)
      const seen = page.locator(path === '/advisory' ? '.rs-ways' : '.rs-ladder')
      assert.ok((await seen.innerText()).includes(price), `${path}: the price stands beside what it buys`)
      const [letterY, seenY, requestY] = await page.evaluate((c) => ['.rs-letter', c, '#request'].map((q) => document.querySelector(q).getBoundingClientRect().top), path === '/advisory' ? '.rs-ways' : '.rs-ladder')
      assert.ok(letterY < seenY && seenY < requestY, `${path}: free first, then the price, then the request`)
      await page.locator('.rs-buy .rs-text-link').first().click()
      assert.match(page.url(), path === '/advisory' ? /#ways-title$/ : /#ladder-title$/)
      await context.close()
    }
  })

  await check('The letter: change a number, get a new answer, and send exactly that', async () => {
    const { page, context, errors } = await open('/advisory')
    const sent = []
    page.on('request', (r) => r.url().endsWith('/api/event') && sent.push(r.postData()))
    const answer = page.locator('.rs-letter li:last-child [role=status]')
    assert.match(await answer.innerText(), /Not yet.*Fewer than 12 usable: stop/s)
    assert.equal(await page.locator('.rs-attached').count(), 0, 'the example never travels')
    const price = page.getByLabel('Price of the build, in euros')
    await price.fill('60000')
    assert.match(await answer.innerText(), /No, at this price/)
    assert.equal(await page.locator('.rs-ways li[data-suggested] .rs-way-n').innerText(), 'You count it')
    await price.fill('6000')
    assert.match(await answer.innerText(), /Not yet.*Fewer than 9 usable/s, 'the old number is replaced, never extended')
    await page.getByLabel('Minutes for each one today').click()
    await price.click()
    await page.keyboard.type('15.000')
    assert.match(await answer.innerText(), /Fewer than 12 usable/)
    await price.fill('')
    assert.match(await answer.innerText(), /Fill in the empty number/)
    await price.fill('18,500')
    await page.keyboard.press('Tab')
    assert.equal(await price.inputValue(), '18,500')
    await page.getByLabel('What you handle').fill('SECRET-4712 claims')
    assert.match(await answer.innerText(), /SECRET-4712 claims/)
    await page.getByRole('link', { name: 'Ask for a sprint' }).click()
    assert.ok(await page.getByLabel(/Decision sprint/).isChecked())
    assert.match(await page.locator('.rs-attached-letter').innerText(), /€18,500/)
    await page.getByLabel(/The decision/).fill('We have to answer by Friday.')
    const cdp = await context.newCDPSession(page)
    await cdp.send('Page.enable')
    const asked = new Promise((done) => cdp.on('Page.frameRequestedNavigation', (e) => done(e.url)))
    await page.getByRole('button', { name: 'Open it as an email' }).click()
    assert.match(decodeURIComponent(await asked), /decision sprint[\s\S]*I am asking for: Decision sprint, €2,900[\s\S]*Friday[\s\S]*SECRET-4712 claims[\s\S]*€18,500/)
    assert.ok(sent.length > 0 && sent.every((b) => !/SECRET|18/.test(b)), 'no event carries what was typed')
    assert.deepEqual(errors, [])
    await context.close()
  })

  await check('The sprint example changes its answer after the fix', async () => {
    const { page, context } = await open('/advisory')
    assert.equal(await page.locator('.rs-cases li[data-outcome=usable]').count(), 9)
    await page.getByRole('button', { name: 'After one fix' }).click()
    assert.equal(await page.locator('.rs-cases li[data-outcome=usable]').count(), 15)
    assert.match(await page.locator('.rs-sprint [role=status]').innerText(), /15\s*in 20[\s\S]*Yes, with the price list fixed first/)
    await context.close()
  })

  await check('Mentorship: the letter answers three starting points', async () => {
    const { page, context } = await open('/mentorship')
    const answer = page.locator('.rs-letter li:last-child [role=status]')
    assert.match(await answer.innerText(), /Evaluation/)
    await page.getByLabel('Where you are now').selectOption('hidden')
    assert.match(await answer.innerText(), /Proof/)
    await page.getByLabel('Hours a week').fill('2')
    assert.match(await page.locator('.rs-letter').innerText(), /8 hours in four weeks/)
    assert.match(await page.locator('.rs-attached-letter').innerText(), /2 hours a week/)
    await context.close()
  })

  await check('Mentorship: the second example shows its own question and answer', async () => {
    const { page, context } = await open('/mentorship')
    await page.getByRole('button', { name: /forward deployed/ }).click()
    assert.ok(await page.locator('.rs-pack .rs-question').isVisible())
    await context.close()
  })

  await check('Do Not Track and Global Privacy Control stop every event', async () => {
    const context = await browser.newContext({ extraHTTPHeaders: headers })
    await context.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
    const page = await context.newPage()
    let sent = 0
    page.on('request', (r) => r.url().endsWith('/api/event') && (sent += 1))
    await page.goto(`${site.base}/commitment-check`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Draft that holds up' }).click()
    await page.waitForTimeout(150)
    assert.equal(sent, 0)
    await context.close()
  })

  await check('Without JavaScript the page is complete and shows no dead controls', async () => {
    const { page, context } = await open('/commitment-check', { javaScriptEnabled: false })
    assert.ok(await page.getByRole('heading', { level: 1 }).isVisible())
    assert.match(await page.locator('.rs-findings').innerText(), /Check this/)
    assert.equal(await page.getByRole('button', { name: 'Draft that holds up' }).isVisible(), false)
    await context.close()
  })

  await check('Keyboard: skip link first, then the menu opens on a phone', async () => {
    const { page, context } = await open('/', { viewport: { width: 375, height: 812 } })
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content')
    await page.locator('.rs-top summary').press('Enter')
    assert.ok(await page.locator('.rs-menu').isVisible())
    if (shots) await page.screenshot({ path: resolve(shots, 'menu-375.jpg'), type: 'jpeg', quality: 72 })
    await context.close()
  })
} finally {
  await browser.close()
  site.stop()
}
for (const [ok, name] of results) console.log(ok ? 'pass' : 'FAIL', name)
const failed = results.filter(([ok]) => !ok).length
console.log(`${results.length - failed} pass, ${failed} fail${axe ? '' : ' (axe not installed)'}`)
process.exitCode = failed ? 1 : 0

// Browser checks for the script-tag version. Needs Playwright, so it is not part
// of the default *.test.mjs run.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import test, { after, before } from 'node:test'

const { chromium } = createRequire(import.meta.url)('playwright')
const folder = new URL('../', import.meta.url)
let browser, server, base

before(async () => {
  server = createServer(async (request, response) => {
    const name = request.url.slice(1)
    try {
      const body = await readFile(new URL(name, folder))
      response.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript' : 'text/html')
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}`
  browser = await chromium.launch()
})
after(async () => {
  await browser?.close()
  server?.close()
})

async function open(width, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, ...options })
  await context.route(/^https:/, (route) => route.fulfill({ body: 'stub' }))
  const page = await context.newPage()
  await page.goto(`${base}/demo.html`)
  await page.locator('.ewa').waitFor()
  return page
}
const openCount = (page) => page.locator('.ewa-menu[open]').count()
const focused = (page) =>
  page.evaluate(() => document.activeElement?.shadowRoot?.activeElement?.textContent ?? null)

for (const width of [375, 1440]) {
  test(`${width}px: keyboard opens, closes and never leaves focus under a menu`, async () => {
    const page = await open(width)
    await page.locator('.ewa-button').nth(3).focus()
    await page.keyboard.press('Enter')
    assert.equal(await openCount(page), 1)
    await page.keyboard.press('Tab')
    assert.match(await focused(page), /^Key takeaways/)
    await page.keyboard.press('Escape')
    assert.equal(await openCount(page), 0)
    assert.equal(await focused(page), 'Perplexity')

    await page.keyboard.press('Enter')
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab')
    assert.equal(await focused(page), 'Read the exact prompts')
    assert.equal(await openCount(page), 0)
  })

  test(`${width}px: choosing a question opens a tab and returns focus`, async () => {
    const page = await open(width)
    await page.locator('.ewa-button').first().focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    const [tab] = await Promise.all([page.context().waitForEvent('page'), page.keyboard.press('Enter')])
    await tab.waitForURL(/chatgpt\.com/)
    const prompt = new URL(tab.url()).searchParams.get('q')
    assert.match(prompt, /Title: How a two-person studio plans its week\nSite: Example\nLink: https:\/\/example\.com\/blog\/weekly-plan\n/)
    assert.equal(await openCount(page), 0)
    assert.equal(await focused(page), 'ChatGPT')
  })
}

test('phone: tapping a lower assistant while a menu is open switches to it, in view', async () => {
  const page = await open(375, { hasTouch: true, isMobile: true })
  await page.locator('.ewa-button').first().tap()
  await page.locator('.ewa-button').nth(3).tap()
  const current = page.locator('.ewa-menu[open] > summary')
  await page.waitForFunction(
    () => document.querySelector('explore-with-ai').shadowRoot.querySelectorAll('.ewa-menu[open]').length === 1
  )
  assert.equal(await current.innerText(), 'Perplexity')
  const { y } = await current.boundingBox()
  assert.ok(y >= 0 && y < 800, `button at ${y}`)
})

test('JSON settings apply, attributes win, and attribute changes re-render', async () => {
  const page = await open(1440)
  await page.evaluate(() => {
    const element = document.createElement('explore-with-ai')
    element.id = 'made'
    element.innerHTML = `<script type="application/json">${JSON.stringify({
      title: 'From JSON', url: 'https://example.com/json', siteName: 'JSON site', theme: 'dark',
      favoritesSite: 'https://example.com', labels: { heading: 'Ask' },
    })}</scr` + 'ipt>'
    element.setAttribute('assistants', 'claude')
    document.body.append(element)
  })
  const made = page.locator('#made')
  const text = () => made.locator('.ewa-prompt').first().textContent()
  assert.equal(await made.locator('.ewa-heading').textContent(), 'Ask')
  assert.deepEqual(await made.locator('.ewa-menu > summary').allTextContents(), ['Claude'])
  assert.equal(await made.locator('.ewa-favorites').count(), 1)
  assert.match(await text(), /Title: From JSON\nSite: JSON site\nLink: https:\/\/example\.com\/json/)
  await made.evaluate((element) => element.setAttribute('site-name', 'Attribute'))
  assert.match(await text(), /Site: Attribute/)
  await made.evaluate((element) => element.setAttribute('assistants', 'nope'))
  assert.equal(await made.locator('.ewa').count(), 0)
})

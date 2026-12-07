// With the built site running locally, run: node scripts/qa/enterprise-reflow.mjs
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer'

const origin = process.env.QA_BASE_URL || 'http://127.0.0.1:3000'
const browser = await puppeteer.launch({ headless: true })

try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage()
    try {
      await page.setViewport({ width, height: 844 })
      await page.setCacheEnabled(false)
      const session = await page.createCDPSession()
      await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 30 } })
      const response = await page.goto(new URL('/enterprise', origin).href)
      assert.equal(response?.status(), 200)
      await page.evaluate(() => document.fonts.ready)

      const summary = await page.waitForSelector('main figure summary')
      await summary.focus()
      await page.keyboard.press('Enter')
      assert.equal(await page.$eval('main figure details', (detail) => detail.open), true)

      const clipped = await page.$eval('main figure', (figure) => {
        const bounds = figure.getBoundingClientRect()
        const nodes = document.createNodeIterator(figure, NodeFilter.SHOW_TEXT)
        const overflow = []
        let node
        while ((node = nodes.nextNode())) {
          if (!node.textContent.trim()) continue
          const range = document.createRange()
          range.selectNodeContents(node)
          if ([...range.getClientRects()].some((r) =>
            r.width && (r.left < bounds.left - 1 || r.right > bounds.right + 1))) {
            overflow.push(node.textContent.trim())
          }
        }
        return overflow
      })
      assert.deepEqual(clipped, [], `Billing example clips text at ${width}px with enlarged fonts`)
      console.log(`${width}px, 32px browser default: all example text fits`)
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}

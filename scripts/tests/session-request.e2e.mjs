// Walks from each tool to a session request on a running site. Every request to /api/intake is
// answered here, so nothing leaves the browser and no email is sent. All input is synthetic.
//   BASE_URL=http://localhost:3000 node scripts/tests/session-request.e2e.mjs [folder for screenshots]
// The session pages must be open: run it on `next dev` or on a build with VERCEL_ENV=preview.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.env.BASE_URL ?? 'http://localhost:3000'
const shots = process.argv[2]
if (shots) mkdirSync(shots, { recursive: true })
const browser = await chromium.launch()
const FIXTURE = { question: 'SYNTHETIC-4711. Build or buy a quoting assistant?', name: 'Synthetic Person', email: 'person@example.com' }

const TOOLS = [
  {
    name: 'architecture-review',
    offer: '/advisory',
    attached: /gap|review/i,
    use: async (page) => {
      await page.getByRole('radio', { name: 'I can show it', exact: true }).first().check()
      await page.getByRole('radio', { name: 'Not yet', exact: true }).nth(1).check()
    },
  },
  {
    name: 'career-navigator',
    offer: '/mentorship',
    attached: /Software engineer|applied AI/i,
    use: async (page) => {
      await page.getByRole('radio', { name: 'Software engineer', exact: true }).check()
      await page.getByRole('radio', { name: 'Applied AI engineer', exact: true }).check()
    },
  },
  {
    name: 'where-to-run',
    offer: '/advisory',
    attached: /Where to run it: Nothing fits yet/i,
    use: (page) => page.getByRole('radio', { name: 'Data we may not share', exact: true }).check(),
  },
  {
    name: 'payback',
    path: '/resources',
    offer: '/advisory',
    link: '.rs-payback a[href="/advisory"]',
    attached: /Payback: It pays back within a year[\s\S]*€1,000/,
    use: async (page) => {
      await page.getByLabel('Price of the build, in euros').fill('1000')
      await page.getByRole('slider').fill('80')
      assert.match(await page.locator('.rs-payoff').innerText(), /within a year[\s\S]*1 month[\s\S]*4 months/)
    },
  },
]

const results = []
const check = async (name, run) => {
  try {
    await run()
    results.push([true, name])
  } catch (e) {
    results.push([false, `${name}\n    ${String(e.message).split('\n').slice(0, 6).join('\n    ')}`])
  }
}
const open = async (width, reply) => {
  const context = await browser.newContext({ viewport: { width, height: width < 700 ? 812 : 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const sent = []
  await context.route('**/api/intake', (route) => {
    sent.push(route.request().postDataJSON())
    return route.fulfill(reply ?? { status: 200, json: { ok: true, ackSent: true } })
  })
  return { page, context, sent }
}
const go = async (page, path) => {
  await page.goto(base + path, { waitUntil: 'load' })
  await page.waitForTimeout(800)
}
const fill = async (page) => {
  await page.locator('#request textarea').fill(FIXTURE.question)
  await page.getByLabel('Your name').fill(FIXTURE.name)
  await page.getByLabel('Your email').fill(FIXTURE.email)
}
const shot = async (page, name) => {
  if (shots) await page.locator('#request').screenshot({ path: `${shots}/${name}.jpg`, type: 'jpeg', quality: 75 })
}

const jobs = [375, 1440].flatMap((width) => [
  ...TOOLS.map((tool) => () =>
    check(`${tool.name} at ${width}: the result reaches the request, and only when it is kept`, async () => {
      for (const keep of [true, false]) {
        const { page, context, sent } = await open(width)
        await go(page, tool.path ?? `/resources/${tool.name}`)
        await tool.use(page)
        await page.locator(tool.link ?? `main a[href="${tool.offer}"]`).last().click()
        await page.waitForURL(`**${tool.offer}`)
        assert.match(await page.locator('.rs-attached').innerText(), tool.attached)
        if (!keep) await page.getByRole('button', { name: 'Leave this out' }).click()
        await fill(page)
        await page.getByRole('checkbox').check()
        await page.locator('#request button[type=submit]').click()
        await page.locator('.rs-sent').waitFor()
        assert.equal(sent.length, 1)
        assert.equal(sent[0].consent, true)
        assert.equal(sent[0].intent, tool.offer === '/advisory' ? 'strategy' : 'mentorship')
        assert.match(sent[0].message, /SYNTHETIC-4711/)
        assert.equal(/Attached from a FrankX resource/.test(sent[0].message), keep)
        await context.close()
      }
    }),
  ),
  () =>
    check(`No permission at ${width}: nothing is sent, the text stays, and there is another way`, async () => {
      const { page, context, sent } = await open(width)
      await go(page, '/advisory')
      await fill(page)
      await page.locator('#request button[type=submit]').click()
      const notice = page.locator('#request-declined')
      assert.match(await notice.innerText(), /Nothing was sent/)
      assert.equal(await notice.evaluate((e) => e === document.activeElement), true, 'focus moves to the notice')
      assert.match(decodeURIComponent(await notice.getByRole('link').getAttribute('href')), /^mailto:frank@frankx\.ai[\s\S]*SYNTHETIC-4711/)
      assert.equal(await page.locator('#request textarea').inputValue(), FIXTURE.question)
      assert.equal(sent.length, 0)
      await shot(page, `no-permission-${width}`)
      await page.getByRole('checkbox').check()
      assert.equal(await notice.count(), 0)
      await page.locator('#request button[type=submit]').click()
      await page.locator('.rs-sent').waitFor()
      assert.equal(sent.length, 1)
      await context.close()
    }),
  () =>
    check(`A refused request at ${width} keeps the text`, async () => {
      const { page, context } = await open(width, { status: 429, json: { ok: false } })
      await go(page, '/mentorship')
      await fill(page)
      await page.getByRole('checkbox').check()
      await page.locator('#request button[type=submit]').click()
      assert.match(await page.locator('.rs-error').innerText(), /Too many messages[\s\S]*still here/)
      assert.equal(await page.locator('#request textarea').inputValue(), FIXTURE.question)
      await context.close()
    }),
])
await Promise.all([0, 1, 2].map(async () => { for (let job; (job = jobs.shift()); ) await job() }))
await browser.close()
for (const [ok, name] of results) console.log(ok ? 'pass' : 'FAIL', name)
const failed = results.filter(([ok]) => !ok).length
console.log(`${results.length - failed} pass, ${failed} fail`)
process.exitCode = failed ? 1 : 0

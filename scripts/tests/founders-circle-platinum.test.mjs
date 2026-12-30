import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8')

test('the Platinum price stays the sum of the two published prices', async () => {
  const [tiers, pricing, products, llms] = await Promise.all(
    ['data/founders-circle-tiers.ts', 'app/pricing/page.tsx', 'data/products.ts', 'app/llms.txt/route.ts'].map(read),
  )
  const sprint = Number(tiers.match(/SPRINT_FROM_EUR = (\d+)/)[1])
  const circle = Number(
    products.slice(products.indexOf("slug: 'founders-circle'")).match(/eur: (\d+)/)[1],
  )
  assert.ok(pricing.includes(`From €${sprint.toLocaleString('en-US')}`))
  assert.ok(llms.includes(`from €${(sprint + circle).toLocaleString('en-US')}`))
})

test('the chosen level travels from the Platinum page to the application message', async () => {
  const [page, form, route] = await Promise.all(
    [
      'app/founders-circle/platinum/page.tsx',
      'components/founders-circle/FoundersCircleApplicationForm.tsx',
      'app/api/founders-circle/apply/route.ts',
    ].map(read),
  )
  assert.match(page, /\/founders-circle\/apply\?tier=platinum/)
  assert.match(form, /get\('tier'\) === 'platinum'/)
  assert.match(route, /VALID_TIERS\.has\(application\.tier\)/)
  assert.match(route, /`Level: \$\{application\.tier\}`/)
})

import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = process.cwd()

const AUDIENCE_TRACKS = [
  'Students',
  'Researchers',
  'AI Architects',
  'Worldbuilders',
  'Founders',
  'Creators',
]

const REQUIRED_KIT_SLUGS = [
  'gencreator-income-kit',
  'multi-agent-ops',
  'arcanea-worldkeeper-kit',
  'sovereign-box-pro',
]

const BANNED_PATTERNS = [
  { name: 'higgsfield', re: /\bhiggsfield\b/i },
  { name: 'countdown-scarcity', re: /\b(only \d+ (left|remaining)|offer expires in \d+|last chance before|act now before it disappears)\b/i },
  { name: 'fake-testimonial-or-income-guarantee', re: /\b(verified testimonial|guaranteed income|guaranteed revenue|autopilot income|effortless passive)\b/i },
  { name: 'oracle-current-employer', re: /\b(currently (?:at|with) oracle|works? at oracle|working at oracle|principal ai architect at oracle|oracle employee)\b/i },
]

function walk(dir, exts = ['.ts', '.tsx']) {
  const out = []
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.next' || entry === '.worktrees' || entry.startsWith('.git')) continue
    const full = path.join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) walk(full, exts).forEach((f) => out.push(f))
    else if (exts.some((ext) => entry.endsWith(ext))) out.push(full)
  }
  return out
}

function knownCheckoutSkus() {
  const source = readFileSync(path.join(ROOT, 'lib', 'checkout-products.ts'), 'utf8')
  const start = source.indexOf('export const CHECKOUT_PRODUCTS')
  const map = source.slice(start, source.indexOf('};', start))
  return new Set([...map.matchAll(/^\s*['"]([^'"]+)['"]:\s*\{/gm)].map((m) => m[1]))
}

test('app/shop renders all 6 audience tracks and bridges cleanly to /books without SSR opacity:0 trap', () => {
  const shopPagePath = path.join(ROOT, 'app', 'shop', 'page.tsx')
  assert.equal(existsSync(shopPagePath), true, 'app/shop/page.tsx must exist')

  const shopFiles = walk(path.join(ROOT, 'app', 'shop'), ['.ts', '.tsx', '.css'])
  const shopSource = shopFiles.map((f) => readFileSync(f, 'utf8')).join('\n')

  for (const track of AUDIENCE_TRACKS) {
    assert.ok(
      new RegExp(`\\b${track.replace(/\s+/g, '\\s+')}\\b`, 'i').test(shopSource),
      `app/shop must include audience track "${track}"`
    )
  }

  assert.match(shopSource, /href\s*=\s*(?:["']\/books["']|\{["']\/books["']\})/, 'app/shop must link cleanly to /books')
  assert.equal(existsSync(path.join(ROOT, 'app', 'books', 'page.tsx')), true, 'app/books/page.tsx must exist')

  // Zero SSR initial={{ opacity: 0 }} above-the-fold trap in app/shop and app/books
  for (const file of [...walk(path.join(ROOT, 'app', 'shop')), ...walk(path.join(ROOT, 'app', 'books'))]) {
    const src = readFileSync(file, 'utf8')
    assert.equal(
      /initial=\{\{\s*opacity:\s*0\b/.test(src),
      false,
      `${path.relative(ROOT, file)} contains SSR initial={{ opacity: 0 }} trap`
    )
  }
})

test('data/products.json registers all 4 new kit SKUs with honest CTAs, skipIf/buyIf, and valid checkout routing', () => {
  const productsPath = path.join(ROOT, 'data', 'products.json')
  const products = JSON.parse(readFileSync(productsPath, 'utf8'))
  assert.ok(Array.isArray(products) && products.length > 0, 'data/products.json must be a non-empty array')

  for (const slug of REQUIRED_KIT_SLUGS) {
    const item = products.find((p) => p.slug === slug || p.id === slug)
    assert.ok(item, `Missing flagship kit "${slug}" in data/products.json`)
    assert.ok(typeof item.name === 'string' && item.name.length > 2, `${slug} missing name`)
    assert.ok(item.offer && Number(item.offer.primaryPrice) > 0, `${slug} must have positive offer.primaryPrice`)
    assert.ok(
      typeof item.offer.ctaPrimaryHref === 'string' &&
        (item.offer.ctaPrimaryHref.startsWith('/waitlist?intent=') || item.offer.ctaPrimaryHref.startsWith('https://')),
      `${slug} ctaPrimaryHref must target /waitlist?intent=... or explicit https:// URL (got ${item.offer?.ctaPrimaryHref})`
    )

    // Verify skipIf / buyIf guidance is recorded
    const serialized = JSON.stringify(item)
    assert.ok(
      Object.prototype.hasOwnProperty.call(item, 'skipIf') || /"skipIf"\s*:/.test(serialized),
      `${slug} must include skipIf buyer qualification`
    )
    assert.ok(
      Object.prototype.hasOwnProperty.call(item, 'buyIf') || /"buyIf"\s*:/.test(serialized),
      `${slug} must include buyIf buyer qualification`
    )
  }
})

test('zero unregistered CheckoutButton SKUs across app/shop, app/books, and components', () => {
  const skus = knownCheckoutSkus()
  const offenders = []
  const dirs = [
    path.join(ROOT, 'app', 'shop'),
    path.join(ROOT, 'app', 'books'),
    path.join(ROOT, 'components'),
  ]
  for (const dir of dirs) {
    for (const file of walk(dir)) {
      const source = readFileSync(file, 'utf8')
      if (!source.includes('CheckoutButton')) continue
      for (const match of source.matchAll(/productId=(?:"([^"]+)"|\{'([^']+)'\}|\{"([^"]+)"\})/g)) {
        const sku = match[1] ?? match[2] ?? match[3]
        if (!skus.has(sku)) offenders.push(`${path.relative(ROOT, file)}: "${sku}"`)
      }
      for (const match of source.matchAll(/checkoutId:\s*'([^']+)'/g)) {
        if (!skus.has(match[1])) offenders.push(`${path.relative(ROOT, file)}: checkoutId "${match[1]}"`)
      }
    }
  }
  assert.deepEqual(offenders, [], `Unregistered CheckoutButton SKUs found:\n${offenders.join('\n')}`)
})

test('M5 storefront surfaces (data/products.json, app/shop, app/books) contain zero banned terms', () => {
  const files = [
    path.join(ROOT, 'data', 'products.json'),
    ...walk(path.join(ROOT, 'app', 'shop'), ['.ts', '.tsx', '.md', '.json']),
    ...walk(path.join(ROOT, 'app', 'books'), ['.ts', '.tsx', '.md', '.json']),
  ]
  for (const file of files) {
    const content = readFileSync(file, 'utf8')
    for (const { name, re } of BANNED_PATTERNS) {
      assert.equal(re.test(content), false, `${path.relative(ROOT, file)} matched banned pattern "${name}"`)
    }
  }
})

test('regression: all 4 flagship kit waitlist intents resolve to premium-packs and match /products + /shop parity', async () => {
  const {
    WAITLIST_INTENTS,
    LAUNCH_LIST_INTENTS,
    listTypeForIntent,
  } = await import('../../lib/diagnostic/waitlist-intents.ts')

  const waitlistPage = readFileSync(path.join(ROOT, 'app', 'waitlist', 'page.tsx'), 'utf8')
  assert.match(waitlistPage, /LAUNCH_LIST_INTENTS\.has\(intent\)/, 'app/waitlist/page.tsx must resolve LAUNCH_LIST_INTENTS')
  assert.match(waitlistPage, /WAITLIST_INTENTS\[intent\]/, 'app/waitlist/page.tsx must read WAITLIST_INTENTS')
  assert.match(waitlistPage, /listType=\{productLaunch\?\.listType/, 'app/waitlist/page.tsx must pass productLaunch.listType to EmailSignup')

  const products = JSON.parse(readFileSync(path.join(ROOT, 'data', 'products.json'), 'utf8'))
  const shopData = readFileSync(path.join(ROOT, 'app', 'shop', 'components', 'storefront-data.ts'), 'utf8')
  const productsIndex = readFileSync(path.join(ROOT, 'app', 'products', '(index)', 'page.tsx'), 'utf8')

  for (const slug of REQUIRED_KIT_SLUGS) {
    const intentEntry = WAITLIST_INTENTS[slug]
    assert.ok(intentEntry, `WAITLIST_INTENTS missing flagship kit "${slug}"`)
    assert.equal(intentEntry.listType, 'premium-packs', `${slug} must target "premium-packs" waitlist list`)
    assert.equal(listTypeForIntent(slug), 'premium-packs', `listTypeForIntent("${slug}") must return "premium-packs"`)
    assert.equal(
      LAUNCH_LIST_INTENTS.has(slug) || new RegExp(`['"]${slug}['"]\\s*:`).test(waitlistPage),
      true,
      `app/waitlist/page.tsx must recognize "${slug}" via LAUNCH_LIST_INTENTS or intentLabelMap`
    )

    // Catalog parity across data/products.json, /shop storefront-data, and /products index
    const record = products.find((p) => p.slug === slug || p.id === slug)
    assert.ok(record, `data/products.json missing "${slug}"`)
    assert.equal(
      record.offer?.ctaPrimaryHref,
      `/waitlist?intent=${slug}`,
      `${slug} offer.ctaPrimaryHref must match /waitlist?intent=${slug}`
    )
    assert.ok(
      shopData.includes(`'${slug}'`) || shopData.includes(`"${slug}"`),
      `app/shop/components/storefront-data.ts missing "${slug}"`
    )
    assert.ok(
      productsIndex.includes(`'${slug}'`) || productsIndex.includes(`"${slug}"`),
      `app/products/(index)/page.tsx missing "${slug}" in catalog mappings`
    )
  }
})

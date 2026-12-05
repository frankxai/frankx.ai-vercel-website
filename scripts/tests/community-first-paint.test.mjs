import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '..', '..')

test('OpenSourceClient renders first paint visibly without initial hidden SSR traps', () => {
  const src = readFileSync(path.join(ROOT, 'app/open-source/OpenSourceClient.tsx'), 'utf8')
  assert.equal(src.includes('initial="hidden"'), false, 'OpenSourceClient must not use initial="hidden"')
  assert.ok(src.includes('{...fadeUpHero} initial={false}'), 'Hero motion container must override initial={false}')
  assert.ok(src.includes('{...fadeUp} initial={false}'), 'Philosophy motion container must override initial={false}')
  assert.ok(src.includes('variants={containerVariants}\n          initial={false}') || src.includes('variants={containerVariants}\r\n          initial={false}'), 'Product list container must use initial={false}')
})

test('CommunityPage renders all sections visibly on first paint without initial="hidden"', () => {
  const src = readFileSync(path.join(ROOT, 'app/community/page.tsx'), 'utf8')
  assert.equal(src.includes('initial="hidden"'), false, 'CommunityPage must not use initial="hidden"')
  const falseCount = (src.match(/initial=\{false\}/g) || []).length
  assert.equal(falseCount, 6, 'All 6 CommunityPage sections must set initial={false}')
})

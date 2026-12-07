import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '..', '..')

test('OpenSourceClient renders first paint visibly without initial hidden SSR traps', () => {
  const src = readFileSync(path.join(ROOT, 'app/open-source/OpenSourceClient.tsx'), 'utf8')
  assert.equal(src.includes('initial="hidden"'), false, 'OpenSourceClient must not use initial="hidden"')
  assert.equal(/opacity:\s*0(?![.\d])/.test(src), false, 'OpenSourceClient must not trap cards at opacity: 0')
  assert.ok(src.includes('useReducedMotion'), 'OpenSourceClient must respect useReducedMotion')
  assert.ok(src.includes('{ y: 12, opacity: 0.84 }'), 'ProductSection must use subtle SSR-visible reveal ({ y: 12, opacity: 0.84 })')
  assert.ok(src.includes('{...fadeUpHero} initial={false}'), 'Hero motion container must override initial={false}')
  assert.ok(src.includes('{...fadeUp} initial={false}'), 'Philosophy motion container must override initial={false}')
  assert.ok(src.includes('variants={containerVariants}\n          initial={false}') || src.includes('variants={containerVariants}\r\n          initial={false}'), 'Product list container must use initial={false}')
})

test('CommunityPage renders all sections visibly on first paint without initial="hidden"', () => {
  const src = readFileSync(path.join(ROOT, 'app/community/page.tsx'), 'utf8')
  assert.equal(src.includes('initial="hidden"'), false, 'CommunityPage must not use initial="hidden"')
  const motionSections = [...src.matchAll(/<motion\.section\b[\s\S]*?>/g)].map((m) => m[0])
  assert.ok(motionSections.length >= 1, 'CommunityPage must contain motion.section elements')
  for (const tag of motionSections) {
    assert.ok(tag.includes('initial={false}'), `Every <motion.section> in CommunityPage must set initial={false}: ${tag}`)
  }
})

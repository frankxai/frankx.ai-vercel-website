import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const aboutDir = new URL('../../app/about/', import.meta.url)
const sources = readdirSync(aboutDir).filter((name) => name.endsWith('.tsx'))

const countH1 = (name) =>
  (readFileSync(new URL(name, aboutDir), 'utf8').match(/<h1[\s>]/g) ?? []).length

test('/about page.tsx renders one h1, the one labelling the hero section', () => {
  const page = readFileSync(new URL('page.tsx', aboutDir), 'utf8')
  assert.equal(countH1('page.tsx'), 1)
  assert.match(page, /aria-labelledby="about-title"/)
  assert.match(page, /<h1 id="about-title">/)
})

test('/about loading fallback renders no h1 (it streams into the same HTML)', () => {
  assert.equal(countH1('loading.tsx'), 0)
})

test('no other /about component renders an h1', () => {
  for (const name of sources.filter((n) => !['page.tsx', 'loading.tsx'].includes(n))) {
    assert.equal(countH1(name), 0, `${name} must not render an h1`)
  }
})

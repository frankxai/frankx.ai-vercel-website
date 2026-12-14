import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// /blog is server-rendered, then hydrated. An `initial={{ opacity: 0 ... }}`
// is written into the SSR HTML as inline opacity:0, so content stays invisible
// until JS runs. Entrance motion must start visible (initial={false}).
// Allow-list: popups under AnimatePresence render nothing on the server, so
// they may use opacity:0 initial states.
const FILES = ['app/blog/BlogPageClient.tsx', 'components/blog/PremiumVisualCarousel.tsx', 'components/blog/BlogCard.tsx']

for (const file of FILES) {
  test(`${file} does not SSR an opacity:0 initial state`, () => {
    const src = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
    assert.doesNotMatch(src, /initial=\{\{[^}]*opacity:\s*0\s*[,}]/)
  })
}

test('BlogPageClient entrance motion starts visible', () => {
  const src = readFileSync(new URL('../../app/blog/BlogPageClient.tsx', import.meta.url), 'utf8')
  assert.match(src, /initial=\{false\}/)
})

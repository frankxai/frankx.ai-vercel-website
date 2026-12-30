import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

// The route-level loading file creates a second Suspense boundary. Testing
// only BlogPageClient misses articles left in a hidden React stream.
test('the blog index sends the article grid without a script-dependent reveal', () => {
  const route = new URL('../../app/blog/(index)/', import.meta.url)
  const page = readFileSync(new URL('page.tsx', route), 'utf8')
  assert.match(page, /<BlogPageClient\s/)
  assert.match(page, /posts=\{allPosts\}/)
  assert.doesNotMatch(page, /<Suspense\b/)
  for (const ext of ['tsx', 'ts', 'jsx', 'js']) {
    assert.equal(existsSync(new URL(`loading.${ext}`, route)), false)
  }
})

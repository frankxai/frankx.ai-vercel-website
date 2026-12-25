import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('the blog streaming fallback links to the catalogue without a client bundle', () => {
  const page = readFileSync(new URL('../../app/blog/(index)/page.tsx', import.meta.url), 'utf8')
  const fallback = page.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]
  assert.ok(fallback, 'The hidden React stream needs an HTML alternative')
  assert.match(page, /fallback=\{<BlogSkeleton posts=\{allPosts\}/)
  assert.match(fallback, /\.map\(/)
  assert.match(fallback, /href=\{.\/blog\/\$\{post.slug\}/)
  assert.match(fallback, /\{post.title\}/)
})

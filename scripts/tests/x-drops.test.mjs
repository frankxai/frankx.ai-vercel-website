import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const root = process.cwd()

// Execute the real TypeScript modules without a Next.js runtime.
function load(file, overrides = {}) {
  const code = ts.transpileModule(readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  }).outputText
  const module = { exports: {} }
  vm.runInNewContext(code, {
    exports: module.exports,
    module,
    require: (id) => (Object.hasOwn(overrides, id) ? overrides[id] : require(id)),
  }, { filename: file })
  return module.exports
}

const data = load('data/x-drops.ts')
const xDrops = load('lib/x-drops.ts', { '@/data/x-drops': data })
const { X_DROPS, extractTweetId, findXDropByTweetId, getAllXDrops, getXDrop } = xDrops

test('extractTweetId accepts x.com and twitter.com status URLs', () => {
  const id = '1870000000000000000'
  const urls = [
    `https://x.com/frankx_ai/status/${id}`,
    `https://www.x.com/frankx_ai/status/${id}`,
    `https://mobile.x.com/frankx_ai/status/${id}`,
    `https://twitter.com/frankx_ai/status/${id}`,
    `https://www.twitter.com/frankx_ai/status/${id}`,
    `https://mobile.twitter.com/frankx_ai/status/${id}`,
    `http://x.com/frankx_ai/status/${id}?s=20`,
    `https://x.com/frankx_ai/status/${id}#fragment`,
    `https://x.com/frankx_ai/status/${id}/photo/1`,
    `https://x.com/frankx_ai/statuses/${id}`,
    `https://x.com/i/web/status/${id}`,
    `https://x.com/i/status/${id}`,
    `  https://x.com/frankx_ai/status/${id}  `,
    id,
  ]
  for (const url of urls) {
    assert.equal(extractTweetId(url), id, `${url} should resolve to ${id}`)
  }
})

test('extractTweetId rejects non-post links and empty input', () => {
  const invalid = [
    '',
    '   ',
    'not a url',
    'https://frankx.ai/x',
    'https://x.com/frankx_ai',
    'https://x.com/frankx_ai/status/',
    'https://x.com/frankx_ai/status/abc',
    'https://instagram.com/p/1234567890',
    'https://example.com/?next=https://x.com/a/status/123',
    '12345678901234567890123456',
    null,
    undefined,
  ]
  for (const value of invalid) {
    assert.equal(extractTweetId(value), null, `${String(value)} should be rejected`)
  }
})

test('findXDropByTweetId returns undefined until a post ID is attached', () => {
  assert.equal(findXDropByTweetId(null), undefined)
  assert.equal(findXDropByTweetId(undefined), undefined)
  assert.equal(findXDropByTweetId(''), undefined)
  assert.equal(findXDropByTweetId('1870000000000000000'), undefined)
})

test('catalog integrity: unique slugs, valid GitHub source URLs, no duplicate tweet IDs', () => {
  assert.ok(X_DROPS.length >= 12)
  const REPO_URL = /^https:\/\/github\.com\/frankxai\/[a-z0-9-]+$/
  const GUIDE_FILE_URL =
    /^https:\/\/github\.com\/frankxai\/frankx\.ai-vercel-website\/blob\/main\/content\/guides\/[a-z0-9-]+\.mdx$/
  const slugs = new Set()
  const tweetIds = new Set()
  for (const drop of X_DROPS) {
    assert.ok(drop.slug && !slugs.has(drop.slug), `duplicate slug ${drop.slug}`)
    slugs.add(drop.slug)
    assert.ok(
      REPO_URL.test(drop.githubUrl) || GUIDE_FILE_URL.test(drop.githubUrl),
      `${drop.slug}: invalid GitHub source URL ${drop.githubUrl}`,
    )
    assert.ok(drop.copyablePrompt.trim().length > 20, `${drop.slug}: prompt missing`)
    assert.ok(drop.guideSteps.length >= 2, `${drop.slug}: guide steps missing`)
    assert.ok(drop.tags.length >= 1, `${drop.slug}: tags missing`)
    for (const tweetId of drop.tweetIds) {
      assert.match(tweetId, /^\d{1,25}$/, `${drop.slug}: tweet ID must be numeric`)
      assert.ok(!tweetIds.has(tweetId), `duplicate tweet ID ${tweetId}`)
      tweetIds.add(tweetId)
      assert.equal(findXDropByTweetId(tweetId), drop)
    }
  }
})

test('getXDrop and getAllXDrops read the same catalog', () => {
  assert.equal(getAllXDrops().length, X_DROPS.length)
  const dates = Array.from(getAllXDrops(), (drop) => drop.publishedDate)
  assert.deepEqual(dates, [...dates].sort().reverse())
  const first = getAllXDrops()[0]
  assert.equal(getXDrop(first.slug), first)
  assert.equal(getXDrop('does-not-exist'), undefined)
})

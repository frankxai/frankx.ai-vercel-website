import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { articleAuthorJsonLd, buildFrankPerson, canonicalAuthorName } from '../../lib/frank-person.ts'
import { normalizeFaqItems } from '../../lib/blog-faq.ts'

const SITE = 'https://www.frankx.ai'

test('article author JSON-LD references the canonical Person @id', () => {
  const author = articleAuthorJsonLd(SITE)
  const person = buildFrankPerson(SITE)
  assert.equal(author['@id'], person['@id'])
  assert.equal(author.name, 'Frank Riemer')
  assert.equal(author.url, `${SITE}/frank-riemer`)
  assert.equal(canonicalAuthorName('FrankX'), 'Frank Riemer')
  assert.equal(canonicalAuthorName('Frank'), 'Frank Riemer')
})

test('blog article route uses the canonical author helper and frontmatter FAQ schema', async () => {
  const src = await readFile('app/blog/[slug]/page.tsx', 'utf8')
  assert.match(src, /articleAuthorJsonLd/)
  assert.match(src, /FAQPageJsonLd/)
  assert.match(src, /canonicalAuthorName/)
  assert.doesNotMatch(src, /name: post\.author/)
})

test('legacy article pages reference the Person @id', async () => {
  for (const file of [
    'app/blog/soul-frequency-framework/page.tsx',
    'app/blog/intelligence-revolution-2025/page.tsx',
  ]) {
    const src = await readFile(file, 'utf8')
    assert.match(src, /articleAuthorJsonLd/)
  }
})

test('frontmatter FAQ items accept q/a and question/answer', () => {
  assert.deepEqual(normalizeFaqItems([{ q: 'What is a gate?', a: 'A check before publish.' }]), [
    { question: 'What is a gate?', answer: 'A check before publish.' },
  ])
})

test('proxy permanently redirects the apex host when the request reaches the app', async () => {
  const src = await readFile('proxy.ts', 'utf8')
  assert.match(src, /hostname === 'frankx.ai'/)
  assert.match(src, /308/)
})

test('robots still allow the named AI search crawlers', async () => {
  const src = await readFile('app/robots.ts', 'utf8')
  for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'OAI-SearchBot']) {
    assert.match(src, new RegExp(bot))
  }
})

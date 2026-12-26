import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { compile } from '@mdx-js/mdx'
import matter from 'gray-matter'
import remarkGfm from 'remark-gfm'
import { extractFAQFromBody } from '../generate-schema.mjs'

const read = file => readFileSync(new URL('../../' + file, import.meta.url))
const guide = 'guides/the-friday-test'
const posts = ['blog/who-can-promise-a-delivery-date', 'blog/youtube-transcript-to-faq']

for (const route of [guide, ...posts]) {
  test(route + ' compiles with real cover, visible questions and working lesson cross-links', async () => {
    const { data, content } = matter(read('content/' + route + '.mdx').toString())
    await compile(content, { remarkPlugins: [remarkGfm] })
    assert.ok(!data.title.endsWith('?'))
    assert.equal(data.author, 'Frank Riemer')
    const cover = read('public' + data.image)
    assert.equal(cover.toString('ascii', 8, 12), 'WEBP')
    assert.ok(cover.length < 400000, 'short cover payload')
    if (route === guide) {
      for (const slug of posts) assert.ok(content.includes('(/' + slug + ')'))
      assert.ok(data.faqs.length >= 2 && data.faqs.every(item => item.question && item.answer))
      assert.match(content, /<YouTubeEmbed [^>]+structuredData=\{false\}/)
      for (const file of ['index.html', 'friday-test.zip']) assert.ok(content.includes('"/downloads/friday-test/' + file + '"'))
    } else {
      assert.ok(content.includes('(/' + guide + ')'))
      assert.equal(data.faqSource, 'body')
      assert.equal(extractFAQFromBody(content).length, 2)
      assert.ok(data.imageAlt && data.imageCaption)
    }
  })
}

test('the lab supplies its own fallback, keeps the reading page canonical and does not send responses', () => {
  const page = read('public/downloads/friday-test/index.html').toString()
  assert.match(page, /name="robots" content="noindex,follow"/)
  assert.match(page, /<noscript>/)
  assert.match(page, /Try the case on paper/)
  assert.doesNotMatch(page, /fetch\(|XMLHttpRequest|sendBeacon|<form\b|<script[^>]+src=/i)
  const src = page.match(/<img src="([^"]+)"/)[1]
  assert.equal(src, '/images/editorial/friday-test/by-friday.webp')
  assert.ok(read('public' + src).length > 0)
  assert.doesNotMatch(page, /<h1>[^<]*[?]<[/]h1>/)
  const files = JSON.parse(read('data/friday-test/workshop.json').toString())
  assert.equal(Object.keys(files).length, 15)
  assert.ok(files['SKILL.md'] && files['extract_questions.py'])
  assert.deepEqual(JSON.parse(files['inputs/cases.json']).map(c => c.answer), [1, 2, 0])
  assert.match(read('app/downloads/friday-test/friday-test.zip/route.ts').toString(), /createJoeiZip/)
})

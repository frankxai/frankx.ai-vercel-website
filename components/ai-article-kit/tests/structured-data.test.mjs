import assert from 'node:assert/strict'
import test from 'node:test'

import { buildArticle, buildBreadcrumbList, buildFaqPage, serializeJsonLd } from '../structured-data.js'

const base = {
  title: 'T',
  description: 'D',
  url: 'https://example.com/blog/post',
  datePublished: '2026-01-02',
  author: { name: 'A' },
  publisher: { name: 'P' },
}

test('article: required fields, date fallback and no empty optional fields', () => {
  assert.deepEqual(buildArticle(base), {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'T',
    description: 'D',
    url: base.url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': base.url },
    datePublished: '2026-01-02',
    dateModified: '2026-01-02',
    author: { '@type': 'Person', name: 'A' },
    publisher: { '@type': 'Organization', name: 'P' },
  })
})

test('article: relative image and logo become absolute; relative article URL is refused', () => {
  const article = buildArticle({
    ...base,
    image: '/a.png',
    keywords: ['x', 'y'],
    publisher: { name: 'P', logo: '/logo.png' },
  })
  assert.deepEqual(article.image, ['https://example.com/a.png'])
  assert.equal(article.publisher.logo.url, 'https://example.com/logo.png')
  assert.equal(article.keywords, 'x, y')
  assert.throws(() => buildArticle({ ...base, url: '/blog/post' }), TypeError)
})

test('breadcrumbs are numbered from 1 with absolute URLs', () => {
  const { itemListElement } = buildBreadcrumbList(
    [{ name: 'Home', url: '/' }, { name: 'Blog', url: '/blog' }],
    'https://example.com'
  )
  assert.deepEqual(
    itemListElement.map(({ position, item }) => [position, item]),
    [[1, 'https://example.com/'], [2, 'https://example.com/blog']]
  )
})

test('faq: questions map to answers and an empty list gives null', () => {
  assert.equal(buildFaqPage([]), null)
  assert.deepEqual(buildFaqPage([{ question: 'Q', answer: 'A' }]).mainEntity, [
    { '@type': 'Question', name: 'Q', acceptedAnswer: { '@type': 'Answer', text: 'A' } },
  ])
})

test('serialized JSON cannot close its script tag and parses back unchanged', () => {
  const data = buildArticle({ ...base, title: '</script><script>alert("界")' })
  const json = serializeJsonLd(data)
  assert.ok(!json.includes('<'))
  assert.deepEqual(JSON.parse(json), data)
})

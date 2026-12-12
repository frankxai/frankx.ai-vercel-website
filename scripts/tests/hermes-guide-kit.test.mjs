import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { check } from '../../public/downloads/hermes/check-brief.mjs'
import { getOutboundLink } from '../../data/outbound-links.ts'
import { recordsFromPrograms } from '../../lib/tools/record.ts'
import { resolveGoDestination } from '../../lib/tools/go-destination.ts'

const require = createRequire(import.meta.url)
const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8')
const kit = name => read('public/downloads/hermes/' + name)
const example = JSON.parse(kit('brief.json'))
const guides = [
  'hermes-agent-local-setup',
  'nous-portal-mcp-hermes-cloud',
  'n8n-supabase-agent-workflow',
  'openart-higgsfield-product-video'
]
const records = recordsFromPrograms(JSON.parse(read('data/affiliate/programs.json')).programs)
const route = (slug, time = '2026-12-12T12:00Z') => resolveGoDestination({
  slug, records, now: new Date(time), outboundDestination: getOutboundLink(slug)?.destination,
})

test('the offline check and the frame log describe the same edit', () => {
  assert.equal(check(example), 'lamp-017/r1 | 3 shots | 9 seconds | pending review')
  const rows = kit('shot-log.csv').trim().split(/\r?\n/).slice(1)
  assert.equal(rows.length, 3)
  let frame = 0
  for (const [i, row] of rows.entries()) {
    const [job, revision, id, start, end, rate] = row.split(',')
    assert.deepEqual([job, +revision, id, +start, +rate],
      [example.job_id, example.revision, example.shots[i].id, frame, 24])
    frame += example.shots[i].seconds * +rate
    assert.equal(+end, frame)
  }
  assert.equal(frame, 216)
})

test('wrong duration, injection of extra fields and bad shot order fail', () => {
  const long = structuredClone(example)
  long.shots[1].seconds++
  assert.throws(() => check(long), /Expected 9 seconds, got 10/)
  for (const invalid of [null, { ...example, publish: true }, { ...example, revision: 0 },
    { ...example, shots: example.shots.toReversed() }, { ...example, shots: [] }]) {
    assert.throws(() => check(invalid))
  }
})

test('only the issued and current referral is active on the review date', () => {
  assert.equal(route('higgsfield').action, 'hop')
  for (const [slug, href] of Object.entries({
    'nous-portal': 'https://portal.nousresearch.com/',
    openart: 'https://openart.ai/',
    n8n: 'https://n8n.io/',
    supabase: 'https://supabase.com/',
  })) {
    assert.deepEqual(route(slug), { action: 'outbound', href })
  }
  assert.deepEqual(route('higgsfield', '2027-01-27'), { action: 'outbound', href: 'https://higgsfield.ai' })
})

test('the guides render, link to each other, and point to real downloads and routes', async () => {
  const matter = require('gray-matter')
  const { evaluate } = await import(pathToFileURL(require.resolve('@mdx-js/mdx')))
  const { default: gfm } = await import(pathToFileURL(require.resolve('remark-gfm')))
  const runtime = require('react/jsx-runtime')
  const { renderToStaticMarkup } = require('react-dom/server')
  const downloads = new Set()
  const destinations = new Set()
  for (const slug of guides) {
    const { data, content } = matter(read('content/guides/' + slug + '.mdx'))
    assert.ok(data.title && data.description && data.date && data.image)
    const { default: Content } = await evaluate(content, {
      ...runtime, remarkPlugins: [gfm], development: false, baseUrl: import.meta.url,
    })
    const html = renderToStaticMarkup(runtime.jsx(Content, { components: {
      YouTubeEmbed: ({ id, title }) => {
        assert.match(id, /^[\w-]{11}$/)
        assert.ok(title)
        return runtime.jsx('span', { children: title })
      },
    } }))
    assert.match(html, /<h2>/)
    assert.doesNotMatch(html, /fpr=|tolt\.link|\/r\/frankx/)
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('/go/')) {
        assert.ok(route(href.slice(4)).href, href)
        if (route(href.slice(4)).action === 'hop') assert.match(html.slice(0, html.indexOf(href)), /commission|referral benefit/i)
      } else if (href.startsWith('/guides/')) {
        assert.ok(read('content' + href + '.mdx'))
        destinations.add(href.slice(8))
      } else if (href.startsWith('/downloads/')) {
        assert.ok(read('public' + href))
        downloads.add(href)
      } else assert.equal(new URL(href).protocol, 'https:')
    }
  }
  assert.equal(downloads.size, 4)
  for (const slug of guides) assert.ok(destinations.has(slug), 'no inbound guide link for ' + slug)
})

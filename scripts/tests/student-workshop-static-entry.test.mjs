import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const publicRoot = new URL('../../public/', import.meta.url)
const html = await readFile(new URL('students-workshop/index.html', publicRoot), 'utf8')
const canonicalEntry = new URL('https://www.frankx.ai/students-workshop')

test('the extensionless workshop entry resolves the workbook CSS and JavaScript', async () => {
  const references = [
    [/<link rel="stylesheet" href="([^"]+)"/, '/students-workshop/assets/css/styles.css'],
    [/<script src="([^"]+)"/, '/students-workshop/assets/js/app.js'],
  ]
  for (const [pattern, expectedPath] of references) {
    const actual = new URL(html.match(pattern)[1], canonicalEntry)
    assert.equal(actual.origin, canonicalEntry.origin)
    assert.equal(actual.pathname, expectedPath)
    assert.ok((await readFile(new URL(actual.pathname.slice(1), publicRoot))).length > 0)
  }
})

test('the favicon and social card resolve to nonempty site assets', async () => {
  const icon = new URL(html.match(/<link rel="icon" href="([^"]+)"/)[1], canonicalEntry)
  const card = new URL(html.match(/<meta property="og:image" content="([^"]+)"/)[1])
  assert.equal(icon.origin, canonicalEntry.origin)
  assert.equal(card.origin, canonicalEntry.origin)
  const svg = await readFile(new URL(icon.pathname.slice(1), publicRoot), 'utf8')
  assert.match(svg, /<svg[\s>]/)
  const jpeg = await readFile(new URL(card.pathname.slice(1), publicRoot))
  assert.equal(jpeg.subarray(0, 3).toString('hex'), 'ffd8ff')
  assert.ok(jpeg.length < 150 * 1024)
})

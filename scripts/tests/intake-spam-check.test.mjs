import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { register } from 'node:module'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = new URL('../../', import.meta.url)
register(new URL('../test-utils/alias-loader.mjs', import.meta.url), { data: { root: fileURLToPath(root) } })
// Next resolves 'next/server' at build time; plain Node needs the file name.
register(
  'data:text/javascript,' +
    encodeURIComponent(
      "export const resolve = (s, c, next) => next(s === 'next/server' ? 'next/server.js' : s, c)",
    ),
)

const { NextRequest } = await import('next/server.js')
const { POST } = await import('../../app/api/intake/route.ts')
const { clearSpamCheck, SPAM_CHECK_CODE, SPAM_CHECK_FIELD } = await import('../../lib/intake-spam-check.ts')

const enquiry = {
  intent: 'general',
  name: 'Test Visitor',
  email: 'visitor@example.com',
  message: 'I would like a workshop.',
  consent: true,
}
const send = (body) =>
  POST(new NextRequest('https://example.com/api/intake', { method: 'POST', body: JSON.stringify(body) }))

test('a filled spam check is refused openly, and nothing is delivered', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('no provider may be called')
  })
  for (const website of ['https://example.com', ' ']) {
    const response = await send({ ...enquiry, website })
    const json = await response.json()
    assert.equal(response.status, 422)
    assert.equal(json.ok, false)
    assert.equal(json.code, SPAM_CHECK_CODE)
    assert.match(json.error, /not sent/)
  }
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('only a spam-check refusal clears the hidden field', () => {
  const field = { value: 'https://example.com' }
  const form = { elements: { namedItem: (name) => (name === SPAM_CHECK_FIELD ? field : null) } }
  clearSpamCheck(form, undefined)
  assert.equal(field.value, 'https://example.com')
  clearSpamCheck(form, SPAM_CHECK_CODE)
  assert.equal(field.value, '')
})

test('every intake form uses the shared field and clears it after a refusal', async () => {
  for (const path of [
    'components/contact/ContactForm.tsx',
    'components/tallinn-experience/TallinnInterestForm.tsx',
    'components/partnerships/uva/CollaborationIntake.tsx',
  ]) {
    const source = await readFile(new URL(path, root), 'utf8')
    assert.match(source, /name=\{SPAM_CHECK_FIELD\}/, path)
    assert.match(source, /data\.get\(SPAM_CHECK_FIELD\)/, path)
    assert.match(source, /clearSpamCheck\(form, \w+\.code\)/, path)
    assert.doesNotMatch(source, /name="website"/, path)
  }
})

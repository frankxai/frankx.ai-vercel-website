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

test('signups and applications refuse a filled spam check openly, and store nothing', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('no provider may be called')
  })
  const application = {
    name: 'Test Visitor',
    bodyOfWork: 'https://example.com/work',
    campaign: 'A live campaign that is long enough.',
    drift: 'A voice problem that is long enough.',
  }
  for (const route of [
    'subscribe',
    'newsletter',
    'foundry/apply',
    'founders-circle/apply',
    'founder-signal/apply',
    'expert-authority/lead',
  ]) {
    const { POST: signUp } = await import(`../../app/api/${route}/route.ts`)
    const response = await signUp(
      new NextRequest(`https://example.com/api/${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...application, email: 'visitor@example.com', website: 'https://example.com' }),
      }),
    )
    const json = await response.json()
    assert.equal(response.status, 422, route)
    assert.equal(json.code, SPAM_CHECK_CODE, route)
    assert.match(json.error, /not (subscribed|sent)/, route)
    assert.equal(json.success, undefined, route)
  }
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('newsletter forms use the shared field and clear it after a refusal', async () => {
  for (const path of ['components/email-signup.tsx', 'components/connect/ConnectNewsletterForm.tsx']) {
    const source = await readFile(new URL(path, root), 'utf8')
    assert.match(source, /name=\{SPAM_CHECK_FIELD\}/, path)
    assert.match(source, /aria-label=\{SPAM_CHECK_LABEL\}/, path)
    assert.match(source, /data\.code === SPAM_CHECK_CODE\) setWebsite\(['"]{2}\)/, path)
    assert.match(source, /data\.error/, path)
    assert.doesNotMatch(source, /name="website"/, path)
  }
})

test('application forms use the shared field and clear it after a refusal', async () => {
  for (const path of [
    'components/foundry/FoundryApplicationForm.tsx',
    'components/founders-circle/FoundersCircleApplicationForm.tsx',
    'components/founder-signal/ApplyForm.tsx',
    'components/expert-authority/ExpertAuthorityExperience.tsx',
  ]) {
    const source = await readFile(new URL(path, root), 'utf8')
    assert.match(source, /name=\{SPAM_CHECK_FIELD\}/, path)
    assert.match(source, /\{SPAM_CHECK_LABEL\}/, path)
    assert.match(source, /clearSpamCheck\(form, payload\.code\)|\.code === SPAM_CHECK_CODE\) set/, path)
    assert.doesNotMatch(source, /name="website"/, path)
  }
})

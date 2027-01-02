import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import test from 'node:test'

register('../../scripts/tests/support/app-module-hooks.mjs', import.meta.url)
const { argsHash, buildSampleRun, SCENARIO_IDS, toEventStream } = await import('../../lib/agent-studio/sample-run.ts')
const { LIVE_FLAG, SPEND_CAP, liveGate } = await import('../../lib/agent-studio/live-gate.ts')
const { credentialShape, NOTE_MAX, validateFeedback } = await import('../../lib/agent-studio/feedback.ts')
const agui = await import('../../app/api/agent/agui/route.ts')
const feedback = await import('../../app/api/agent/learning-feedback/route.ts')

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
let address = 0
const nextAddress = () => `192.0.2.${(address += 1)}`

function post(handler, path, body, raw) {
  return handler(new Request(`https://www.frankx.ai${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': nextAddress() },
    body: raw ?? JSON.stringify(body),
  }))
}

/** Parses the `data:` frames the way an AG-UI client does. */
function parseStream(text) {
  return text.split('\n\n').filter(Boolean).map((frame) => {
    assert.ok(frame.startsWith('data: '), frame.slice(0, 40))
    return JSON.parse(frame.slice('data: '.length))
  })
}

// Credential-shaped test strings are assembled here so no literal that looks like a key sits in the repository.
const filler = (length, seed = 'a1B2') => seed.repeat(Math.ceil(length / seed.length)).slice(0, length)
const SYNTHETIC = {
  'provider key prefix': ['sk', filler(24)].join('-'),
  'platform token prefix': ['ghp', filler(30)].join('_'),
  'cloud access key id': ['AK', 'IA', filler(16, 'Q7')].join(''),
  'bearer token': ['Bearer', filler(32)].join(' '),
  'signed token': [['ey', 'J', filler(12)].join(''), filler(12), filler(12)].join('.'),
  'private key block': ['-----BEGIN', 'PRIVATE KEY-----'].join(' '),
  'assigned secret': ['api_key', filler(12)].join('='),
  'long opaque string': filler(44),
}

const valid = { runId: 'sample_0123456789ab', rating: 'missed', scope: 'run', reasons: ['wrong-tool'], note: 'It searched when it should have asked.' }

test('every scenario is a well-formed AG-UI run that reports sample mode', () => {
  for (const id of SCENARIO_IDS) {
    const events = buildSampleRun(id)
    assert.equal(events[0].type, 'RUN_STARTED', id)
    assert.match(events[0].runId, /^sample_[a-f0-9]{12}$/, id)
    assert.deepEqual(events[1], { type: 'CUSTOM', name: 'starlight.model', value: { mode: 'sample', provider: null, model: null } })
    const last = events.at(-1)
    assert.equal(last.type, 'RUN_FINISHED', id)
    assert.equal(last.runId, events[0].runId, id)
    assert.equal(events.filter((event) => event.type === 'STEP_STARTED').length, events.filter((event) => event.type === 'STEP_FINISHED').length)
    for (const start of events.filter((event) => event.type === 'TEXT_MESSAGE_START')) {
      assert.ok(events.some((event) => event.type === 'TEXT_MESSAGE_END' && event.messageId === start.messageId))
    }
    for (const start of events.filter((event) => event.type === 'TOOL_CALL_START')) {
      assert.ok(events.some((event) => event.type === 'TOOL_CALL_END' && event.toolCallId === start.toolCallId))
    }
    assert.deepEqual(parseStream(toEventStream(events)), events, 'the stream round-trips')
  }
})

test('a run is deterministic: the same scenario gives the same events', () => {
  for (const id of SCENARIO_IDS) assert.deepEqual(buildSampleRun(id), buildSampleRun(id))
})

test('a read tool finishes; a send or a refund stops at an approval bound to its arguments', () => {
  const read = buildSampleRun('research-brief').at(-1)
  assert.equal(read.outcome, 'success')
  assert.deepEqual(read.interrupts, [])

  for (const [id, riskClass] of [['send-follow-up', 'external-send'], ['issue-refund', 'money']]) {
    const events = buildSampleRun(id)
    const finished = events.at(-1)
    assert.equal(finished.outcome, 'interrupt', id)
    assert.equal(finished.interrupts.length, 1, id)
    const [gate] = finished.interrupts
    assert.equal(gate.riskClass, riskClass)
    assert.equal(gate.argsHash, argsHash(gate.args), 'the hash is computed from the exact arguments shown')
    assert.match(gate.argsHash, /^[a-f0-9]{64}$/)
    assert.match(gate.nonce, /^sample_nonce_[a-f0-9]{16}$/)
    assert.equal(
      events.some((event) => event.type === 'TOOL_CALL_RESULT' && event.toolCallId === gate.toolCallId),
      false,
      'a gated tool never has a result: it did not run',
    )
  }
})

test('changing one argument changes the hash and the nonce would no longer match', () => {
  const [gate] = buildSampleRun('send-follow-up').at(-1).interrupts
  assert.notEqual(argsHash({ ...gate.args, to: 'someone-else@example.com' }), gate.argsHash)
  const reordered = Object.fromEntries(Object.entries(gate.args).reverse())
  assert.equal(argsHash(reordered), gate.argsHash, 'key order does not change the hash')
})

test('the live gate is closed for every combination of settings', () => {
  assert.deepEqual(liveGate({}), { open: false, reason: 'switch-off' })
  assert.deepEqual(liveGate({ [SPEND_CAP]: '5' }), { open: false, reason: 'switch-off' })
  assert.deepEqual(liveGate({ [LIVE_FLAG]: 'on' }), { open: false, reason: 'no-spend-cap' })
  for (const cap of ['0', '-1', 'abc', '']) {
    assert.deepEqual(liveGate({ [LIVE_FLAG]: 'on', [SPEND_CAP]: cap }), { open: false, reason: 'no-spend-cap' }, cap)
  }
  assert.deepEqual(liveGate({ [LIVE_FLAG]: 'on', [SPEND_CAP]: '5' }), { open: false, reason: 'no-adapter' })
  assert.deepEqual(liveGate({ [LIVE_FLAG]: 'true', [SPEND_CAP]: '5' }), { open: false, reason: 'switch-off' }, 'only the exact value "on" counts')
})

test('POST /api/agent/agui streams a sample and makes no outbound request, even with both settings on', async (t) => {
  const outbound = t.mock.method(globalThis, 'fetch', () => { throw new Error('the studio must not call out') })
  const before = { flag: process.env[LIVE_FLAG], cap: process.env[SPEND_CAP] }
  process.env[LIVE_FLAG] = 'on'
  process.env[SPEND_CAP] = '5'
  try {
    const response = await post(agui.POST, '/api/agent/agui', { scenario: 'send-follow-up' })
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/event-stream/)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('x-agent-studio-mode'), 'sample')
    assert.equal(response.headers.get('x-agent-studio-live'), 'no-adapter')
    assert.deepEqual(parseStream(await response.text()), buildSampleRun('send-follow-up'))
  } finally {
    for (const [key, value] of [[LIVE_FLAG, before.flag], [SPEND_CAP, before.cap]]) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
  assert.equal(outbound.mock.callCount(), 0)
})

test('POST /api/agent/agui refuses anything that is not a listed scenario', async () => {
  for (const [body, raw, status, code] of [
    [{ scenario: 'drop-tables' }, undefined, 400, 'unknown_scenario'],
    [{}, undefined, 400, 'unknown_scenario'],
    [[], undefined, 400, 'unknown_scenario'],
    [null, 'not json', 400, 'invalid_json'],
    [null, JSON.stringify({ scenario: 'research-brief', pad: 'x'.repeat(2000) }), 413, 'body_too_large'],
  ]) {
    const response = await post(agui.POST, '/api/agent/agui', body, raw)
    assert.equal(response.status, status, code)
    assert.equal((await response.json()).code, code)
  }
})

test('the studio routes import no model client and no database client', () => {
  for (const path of [
    'app/api/agent/agui/route.ts', 'app/api/agent/learning-feedback/route.ts',
    'lib/agent-studio/sample-run.ts', 'lib/agent-studio/live-gate.ts', 'lib/agent-studio/feedback.ts',
  ]) {
    assert.doesNotMatch(read(path), /@anthropic-ai|openai|@ai-sdk|from 'ai'|supabase|fetch\(|writeFile|console\./, path)
  }
})

test('valid feedback is accepted and reported as not persisted', async () => {
  const response = await post(feedback.POST, '/api/agent/learning-feedback', valid)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = await response.json()
  assert.equal(body.accepted, true)
  assert.equal(body.persisted, false)
  assert.deepEqual(body.received, { runId: valid.runId, rating: 'missed', scope: 'run', reasons: ['wrong-tool'], noteLength: valid.note.length })
  assert.equal(JSON.stringify(body).includes(valid.note), false, 'the note is not echoed')
})

test('each credential shape is refused with 422 and the text never comes back', async () => {
  for (const [shape, secret] of Object.entries(SYNTHETIC)) {
    assert.equal(credentialShape(`my note ${secret} end`), shape, shape)
    const response = await post(feedback.POST, '/api/agent/learning-feedback', { ...valid, note: `see ${secret}` })
    assert.equal(response.status, 422, shape)
    const text = await response.text()
    const body = JSON.parse(text)
    assert.equal(body.code, 'credential_like_text')
    assert.equal(body.accepted, false)
    assert.equal(body.persisted, false)
    assert.equal(text.includes(secret), false, `${shape} was echoed`)
  }
})

test('ordinary notes are not mistaken for credentials', () => {
  for (const note of [
    'The agent picked the wrong tool and stopped too early.',
    'Run sample_0123456789ab finished but the summary skipped /ai-architecture.',
    'Token usage was not shown, which is right for a sample.',
    'https://www.frankx.ai/agent-studio looked fine at 375 wide.',
  ]) assert.equal(credentialShape(note), null, note)
})

test('malformed feedback is refused field by field', async () => {
  const cases = [
    [{ ...valid, runId: 'run_1' }, 'runId'],
    [{ ...valid, rating: 'great' }, 'rating'],
    [{ ...valid, scope: 'world' }, 'scope'],
    [{ ...valid, reasons: ['wrong-tool', 'too-slow', 'other', 'clear-result'] }, 'reasons'],
    [{ ...valid, reasons: ['wrong-tool', 'wrong-tool'] }, 'reasons'],
    [{ ...valid, reasons: ['invented'] }, 'reasons'],
    [{ ...valid, note: 'x'.repeat(NOTE_MAX + 1) }, 'note'],
    [{ ...valid, note: 42 }, 'note'],
    [{ ...valid, email: 'a@example.com' }, 'email'],
  ]
  for (const [body, field] of cases) {
    const result = validateFeedback(body)
    assert.equal(result.ok, false, field)
    assert.ok(result.issues.some((issue) => issue.field === field), field)
    const response = await post(feedback.POST, '/api/agent/learning-feedback', body)
    assert.equal(response.status, 400, field)
    assert.equal((await response.json()).persisted, false)
  }
  for (const body of [null, [], 'text', 7]) assert.equal(validateFeedback(body).ok, false)
  const unparsed = await post(feedback.POST, '/api/agent/learning-feedback', null, '{')
  assert.equal(unparsed.status, 400)
  const large = await post(feedback.POST, '/api/agent/learning-feedback', null, JSON.stringify({ ...valid, pad: 'x'.repeat(5000) }))
  assert.equal(large.status, 413)
})

test('both studio routes are rate limited per address', async () => {
  const headers = { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.250' }
  const run = () => agui.POST(new Request('https://www.frankx.ai/api/agent/agui', { method: 'POST', headers, body: JSON.stringify({ scenario: 'research-brief' }) }))
  for (let i = 0; i < 30; i++) assert.equal((await run()).status, 200, `run ${i + 1}`)
  assert.equal((await run()).status, 429)
  const send = () => feedback.POST(new Request('https://www.frankx.ai/api/agent/learning-feedback', { method: 'POST', headers, body: JSON.stringify(valid) }))
  for (let i = 0; i < 30; i++) assert.equal((await send()).status, 200, `feedback ${i + 1}`)
  assert.equal((await send()).status, 429)
})

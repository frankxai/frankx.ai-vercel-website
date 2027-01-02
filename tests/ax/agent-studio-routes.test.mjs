import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import test from 'node:test'

register('../../scripts/tests/support/app-module-hooks.mjs', import.meta.url)
const { argsHash, buildSampleRun, createPreviewNonce, executeAgentRun, INITIAL_RUN_STATE, runReducer, SCENARIO_IDS, toEventStream } = await import('../../lib/agent-studio/sample-run.ts')
const { LIVE_FLAG, SPEND_CAP, liveGate } = await import('../../lib/agent-studio/live-gate.ts')
const { cancelPendingFeedback, credentialShape, MAX_BODY_BYTES, NOTE_MAX, submitFeedbackRequest, validateFeedback } = await import('../../lib/agent-studio/feedback.ts')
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

function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

test('feedback submission ignores an out-of-order earlier response when a newer submission resolves first', async () => {
  const tracker = { seqRef: { current: 0 }, abortRef: { current: null } }
  const outcomes = []
  const signals = []
  const first = deferred()
  const second = deferred()
  let call = 0
  const send = (_url, init) => {
    signals.push(init.signal)
    return (call += 1) === 1 ? first.promise : second.promise
  }

  const reqA = submitFeedbackRequest(tracker, { ...valid, note: 'first' }, (o) => outcomes.push(o), send)
  const reqB = submitFeedbackRequest(tracker, { ...valid, note: 'second' }, (o) => outcomes.push(o), send)

  assert.equal(signals[0].aborted, true, 'starting request B aborts request A')
  assert.equal(signals[1].aborted, false)

  // Resolve B first, then resolve A afterwards even though its signal was aborted.
  second.resolve(Response.json({ accepted: true, persisted: false, reason: 'Checked B.' }, { status: 200 }))
  await reqB
  first.resolve(Response.json({ accepted: true, persisted: false, reason: 'Stale A.' }, { status: 200 }))
  await reqA

  assert.deepEqual(outcomes.at(-1), { kind: 'checked', reason: 'Checked B.' })
  assert.equal(outcomes.some((o) => o.kind === 'checked' && o.reason === 'Stale A.'), false)
})

test('cancelling pending feedback on edit, close, run switch or unmount prevents late settlement', async () => {
  const tracker = { seqRef: { current: 0 }, abortRef: { current: null } }
  const outcomes = []
  let capturedSignal = null
  const pending = deferred()
  const send = (_url, init) => { capturedSignal = init.signal; return pending.promise }

  const req = submitFeedbackRequest(tracker, valid, (o) => outcomes.push(o), send)
  cancelPendingFeedback(tracker)
  assert.equal(capturedSignal.aborted, true)
  pending.resolve(Response.json({ accepted: true, persisted: false, reason: 'Late response.' }, { status: 200 }))
  await req

  assert.deepEqual(outcomes, [{ kind: 'sending' }])
  const drawerSource = read('components/agent-studio/FeedbackDrawer.tsx')
  assert.match(drawerSource, /requestSeqRef = useRef\(0\)/)
  assert.match(drawerSource, /abortRef = useRef<AbortController \| null>\(null\)/)
  assert.match(drawerSource, /cancelPendingFeedback/)
})

test('closing the feedback drawer mid-submission resets sending to idle so reopening the same run can submit again', async () => {
  const tracker = { seqRef: { current: 0 }, abortRef: { current: null } }
  let outcome = { kind: 'idle' }
  const setOutcome = (next) => { outcome = typeof next === 'function' ? next(outcome) : next }
  const first = deferred()
  const second = deferred()
  const signals = []
  let call = 0
  const send = (_url, init) => {
    signals.push(init.signal)
    return (call += 1) === 1 ? first.promise : second.promise
  }

  // 1. Start submission on runId -> enters 'sending' (submit disabled).
  const req1 = submitFeedbackRequest(tracker, valid, setOutcome, send)
  assert.equal(outcome.kind, 'sending')

  // 2. Close drawer mid-submission -> cancels in-flight request and resets 'sending' to 'idle'.
  const onCloseReset = () => {
    cancelPendingFeedback(tracker)
    setOutcome((current) => (current.kind === 'sending' ? { kind: 'idle' } : current))
  }
  onCloseReset()
  assert.equal(signals[0].aborted, true)
  assert.equal(outcome.kind, 'idle', 'reopening the same runId must have submit re-enabled')

  // 3. Even if the cancelled request resolves late, it does not mutate outcome.
  first.resolve(Response.json({ accepted: true, persisted: false, reason: 'Late response.' }, { status: 200 }))
  await req1
  assert.equal(outcome.kind, 'idle')

  // 4. Reopen same runId and submit again -> completes cleanly.
  const req2 = submitFeedbackRequest(tracker, valid, setOutcome, send)
  assert.equal(outcome.kind, 'sending')
  second.resolve(Response.json({ accepted: true, persisted: false, reason: 'Checked after reopen.' }, { status: 200 }))
  await req2
  assert.deepEqual(outcome, { kind: 'checked', reason: 'Checked after reopen.' })

  // 5. Closing after a settled outcome preserves it (only 'sending' resets to 'idle').
  onCloseReset()
  assert.deepEqual(outcome, { kind: 'checked', reason: 'Checked after reopen.' })

  // 6. Both the !open effect and handleClose() in FeedbackDrawer.tsx perform the exact reset.
  const drawerSource = read('components/agent-studio/FeedbackDrawer.tsx')
  const resetMatches = drawerSource.match(/setOutcome\(\(current\) => \(current\.kind === 'sending' \? \{ kind: 'idle' \} : current\)\)/g) ?? []
  assert.equal(resetMatches.length, 2, 'both the !open effect and handleClose() must reset sending to idle')
})

test('starting a replacement agent run during pacing or streaming never cancels the replacement', async () => {
  const refs = { runSeqRef: { current: 0 }, controllerRef: { current: null } }
  let state = INITIAL_RUN_STATE
  const phases = []
  const dispatch = (action) => {
    state = runReducer(state, action)
    phases.push(state.phase)
  }

  const encoder = new TextEncoder()
  const run1Events = buildSampleRun('research-brief')
  const run2Pending = deferred()
  let call = 0
  const fetchImpl = (_url, init) => {
    call += 1
    if (call === 1) {
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(toEventStream(run1Events)))
          controller.close()
        },
      })
      return Promise.resolve(new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } }))
    }
    return run2Pending.promise.then((res) => {
      if (init?.signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      return res
    })
  }

  const run1 = executeAgentRun({ refs, scenario: 'research-brief', dispatch, paceMs: 30, send: fetchImpl })
  // Wait long enough for run 1 to emit RUN_STARTED and enter a pacing pause, then supersede it.
  await new Promise((resolve) => setTimeout(resolve, 15))
  const run2 = executeAgentRun({ refs, scenario: 'send-follow-up', dispatch, paceMs: 0, send: fetchImpl })
  await run1

  // While run 2 is still pending, run 1 must NEVER have dispatched `cancelled`.
  assert.equal(state.phase, 'connecting')
  assert.equal(phases.includes('cancelled'), false, `unexpected cancelled in ${JSON.stringify(phases)}`)

  run2Pending.resolve(new Response(toEventStream(buildSampleRun('send-follow-up')), {
    status: 200,
    headers: { 'content-type': 'text/event-stream' },
  }))
  await run2
  assert.equal(state.phase, 'paused')
  assert.equal(state.generation, 2)
})

test('RUN_FINISHED ends pacing immediately instead of sleeping after the terminal event', async () => {
  const refs = { runSeqRef: { current: 0 }, controllerRef: { current: null } }
  let state = INITIAL_RUN_STATE
  const dispatch = (action) => { state = runReducer(state, action) }
  const terminalOnly = [
    { type: 'RUN_FINISHED', threadId: 'sample_thread_1', runId: 'sample_0123456789ab', outcome: 'success', interrupts: [] },
  ]
  const startedAt = Date.now()
  await executeAgentRun({
    refs,
    scenario: 'research-brief',
    dispatch,
    paceMs: 5000,
    send: async () => new Response(toEventStream(terminalOnly), { status: 200, headers: { 'content-type': 'text/event-stream' } }),
  })
  assert.equal(state.phase, 'finished')
  assert.ok(Date.now() - startedAt < 500, 'terminal event must not wait for paceMs')
  assert.match(read('components/agent-studio/AgentStudio.tsx'), /function selectScenario[\s\S]*reset\(\)/)
})

test('approval preview generates a fresh unique nonce and states browser-only preview semantics honestly', () => {
  const nonces = new Set(Array.from({ length: 10 }, () => createPreviewNonce()))
  assert.equal(nonces.size, 10, 'each preview mount gets a unique nonce')
  for (const nonce of nonces) assert.match(nonce, /^preview_nonce_[a-f0-9_]+$/)

  const gateSource = read('components/agent-studio/ApprovalGate.tsx')
  assert.match(gateSource, /createPreviewNonce/)
  assert.match(gateSource, /Illustrative preview nonce/)
  assert.match(gateSource, /local browser state only/)
  assert.match(gateSource, /atomically consumes/)
})

test('POST /api/agent/learning-feedback enforces the 4096-byte cap in UTF-8 bytes (4375-byte multi-byte payload -> 413)', async () => {
  // Construct valid JSON whose UTF-16 `.length` is < 4096 but whose UTF-8 byte length is exactly 4375.
  const baseObj = { ...valid, note: '' }
  const overhead = Buffer.byteLength(JSON.stringify(baseObj), 'utf8')
  const euroCount = Math.floor((4375 - overhead) / 3)
  const remainder = 4375 - overhead - euroCount * 3
  const payload = JSON.stringify({ ...valid, note: `${'€'.repeat(euroCount)}${'a'.repeat(remainder)}` })
  assert.equal(Buffer.byteLength(payload, 'utf8'), 4375)
  assert.ok(payload.length < MAX_BODY_BYTES, `UTF-16 length ${payload.length} is under ${MAX_BODY_BYTES}`)

  // Without Content-Length (streaming byte cap check)
  const streamBody = new ReadableStream({
    start(controller) {
      const bytes = new TextEncoder().encode(payload)
      controller.enqueue(bytes.subarray(0, 2000))
      controller.enqueue(bytes.subarray(2000))
      controller.close()
    },
  })
  const streamed = await feedback.POST(new Request('https://www.frankx.ai/api/agent/learning-feedback', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': nextAddress() },
    body: streamBody,
    duplex: 'half',
  }))
  assert.equal(streamed.status, 413)
  const streamedBody = await streamed.json()
  assert.equal(streamedBody.code, 'body_too_large')
  assert.equal(streamedBody.persisted, false)

  // With Content-Length pre-check
  const declared = await feedback.POST(new Request('https://www.frankx.ai/api/agent/learning-feedback', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(payload, 'utf8')),
      'x-forwarded-for': nextAddress(),
    },
    body: payload,
  }))
  assert.equal(declared.status, 413)
  assert.equal((await declared.json()).code, 'body_too_large')

  // AG-UI route also enforces UTF-8 bytes rather than UTF-16 code units (1024-byte cap).
  const aguiMultiByte = JSON.stringify({ scenario: 'research-brief', pad: '€'.repeat(400) })
  assert.ok(aguiMultiByte.length < 1024)
  assert.ok(Buffer.byteLength(aguiMultiByte, 'utf8') > 1024)
  const aguiRes = await post(agui.POST, '/api/agent/agui', null, aguiMultiByte)
  assert.equal(aguiRes.status, 413)
  assert.equal((await aguiRes.json()).code, 'body_too_large')
})

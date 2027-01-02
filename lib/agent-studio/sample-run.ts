import { createHash } from 'node:crypto'

/**
 * Scripted AG-UI runs for /agent-studio. No model is called and nothing leaves the server:
 * the same scenario always produces the same events, so every id starts with `sample_`.
 * Event names follow AG-UI (RUN_STARTED, STEP_*, TEXT_MESSAGE_*, TOOL_CALL_*, RUN_FINISHED, CUSTOM).
 */

export const SCENARIO_IDS = ['research-brief', 'send-follow-up', 'issue-refund'] as const
export type ScenarioId = (typeof SCENARIO_IDS)[number]

export type RiskClass = 'read' | 'external-send' | 'money'

export type ApprovalRequest = {
  approvalId: string
  /**
   * Illustrative sample nonce in scripted mode; the server does not store or consume it here.
   * Production enforcement issues a server-side single-use nonce and consumes it atomically before dispatch.
   */
  nonce: string
  toolCallId: string
  toolName: string
  title: string
  riskClass: Exclude<RiskClass, 'read'>
  riskLine: string
  account: string
  args: Record<string, string>
  argsHash: string
  effect: string
  expiry: string
}

export type AgUiEvent =
  | { type: 'RUN_STARTED'; threadId: string; runId: string }
  | { type: 'CUSTOM'; name: 'starlight.model'; value: { mode: 'sample'; provider: null; model: null } }
  | { type: 'STEP_STARTED'; stepName: string }
  | { type: 'STEP_FINISHED'; stepName: string }
  | { type: 'TEXT_MESSAGE_START'; messageId: string; role: 'assistant' }
  | { type: 'TEXT_MESSAGE_CONTENT'; messageId: string; delta: string }
  | { type: 'TEXT_MESSAGE_END'; messageId: string }
  | { type: 'TOOL_CALL_START'; toolCallId: string; toolCallName: string }
  | { type: 'TOOL_CALL_ARGS'; toolCallId: string; delta: string }
  | { type: 'TOOL_CALL_END'; toolCallId: string }
  | { type: 'TOOL_CALL_RESULT'; toolCallId: string; messageId: string; content: string }
  | { type: 'RUN_FINISHED'; threadId: string; runId: string; outcome: 'success' | 'interrupt'; interrupts: ApprovalRequest[] }

type ToolStep = { name: string; args: Record<string, string>; result?: string }

type Scenario = {
  id: ScenarioId
  label: string
  prompt: string
  steps: Array<{ name: string; text?: string; tool?: ToolStep; gate?: Omit<ApprovalRequest, 'approvalId' | 'nonce' | 'toolCallId' | 'toolName' | 'args' | 'argsHash'> }>
}

const SCENARIOS: Record<ScenarioId, Scenario> = {
  'research-brief': {
    id: 'research-brief',
    label: 'Read and summarise',
    prompt: 'Find what frankx.ai publishes on agent teams and give me three pages to start with.',
    steps: [
      {
        name: 'Search the site',
        tool: {
          name: 'frankx_search_site',
          args: { query: 'agent teams', limit: '3' },
          result:
            'Sample result, not a live search. 3 pages: /playbooks (AI agent playbooks), /ai-architecture (blueprints), /orchestrator-lab (six live weeks).',
        },
      },
      {
        name: 'Write the answer',
        text:
          'Three pages to start with. /playbooks gives the build order for a first agent crew. /ai-architecture holds the production blueprints. /orchestrator-lab is the live programme for one real job. This tool only reads, so nothing needed your approval.',
      },
    ],
  },
  'send-follow-up': {
    id: 'send-follow-up',
    label: 'Send an email',
    prompt: 'Draft a two-line follow-up to the workshop lead and send it.',
    steps: [
      {
        name: 'Draft the message',
        text: 'Draft ready. Sending it leaves your account, so the run stops here until you decide.',
      },
      {
        name: 'Ask before sending',
        tool: {
          name: 'GMAIL_SEND_EMAIL',
          args: {
            to: 'lead@example.com',
            subject: 'Following up on the workshop',
            body: 'Thanks for joining on Tuesday. The notes are attached; reply if a second session would help.',
          },
        },
        gate: {
          title: 'Send an email to 1 person',
          riskClass: 'external-send',
          riskLine: 'Sends outside your account',
          account: 'Sample mailbox (no account is connected)',
          effect: '1 email in Sent',
          expiry: 'In a live run this request lapses 5 minutes after it is raised.',
        },
      },
    ],
  },
  'issue-refund': {
    id: 'issue-refund',
    label: 'Refund a payment',
    prompt: 'Refund the duplicate charge from last week.',
    steps: [
      {
        name: 'Find the charge',
        text: 'One duplicate charge matches. Agents do not move money here, so the refund is staged for the account owner.',
      },
      {
        name: 'Stage the refund',
        tool: {
          name: 'STRIPE_CREATE_REFUND',
          args: { charge: 'sample_charge_0001', amount: '49.00', currency: 'EUR', reason: 'duplicate' },
        },
        gate: {
          title: 'Refund 49.00 EUR on 1 charge',
          riskClass: 'money',
          riskLine: 'Involves money',
          account: 'Sample payments account (no account is connected)',
          effect: 'Nothing is charged or refunded by the agent',
          expiry: 'A staged request waits for the owner; the agent cannot execute it.',
        },
      },
    ],
  },
}

export function listScenarios(): Array<Pick<Scenario, 'id' | 'label' | 'prompt'>> {
  return SCENARIO_IDS.map((id) => ({ id, label: SCENARIOS[id].label, prompt: SCENARIOS[id].prompt }))
}

export function isScenarioId(value: unknown): value is ScenarioId {
  return typeof value === 'string' && (SCENARIO_IDS as readonly string[]).includes(value)
}

function digest(value: string, length = 12): string {
  return createHash('sha256').update(value).digest('hex').slice(0, length)
}

/** Keys sorted, so two argument objects with the same content always hash the same. */
export function argsHash(args: Record<string, string>): string {
  const canonical = JSON.stringify(Object.keys(args).sort().map((key) => [key, args[key]]))
  return createHash('sha256').update(canonical).digest('hex')
}

/** Splits on spaces so the client can pace the text; joined deltas rebuild it exactly. */
function textDeltas(text: string): string[] {
  return text.match(/\S+\s*/g) ?? []
}

export function buildSampleRun(scenarioId: ScenarioId): AgUiEvent[] {
  const scenario = SCENARIOS[scenarioId]
  const runId = `sample_${digest(`run:${scenario.id}`)}`
  const threadId = `sample_thread_${digest(`thread:${scenario.id}`, 8)}`
  const events: AgUiEvent[] = [
    { type: 'RUN_STARTED', threadId, runId },
    { type: 'CUSTOM', name: 'starlight.model', value: { mode: 'sample', provider: null, model: null } },
  ]
  const interrupts: ApprovalRequest[] = []

  scenario.steps.forEach((step, index) => {
    events.push({ type: 'STEP_STARTED', stepName: step.name })
    if (step.text) {
      const messageId = `sample_msg_${index}`
      events.push({ type: 'TEXT_MESSAGE_START', messageId, role: 'assistant' })
      for (const delta of textDeltas(step.text)) events.push({ type: 'TEXT_MESSAGE_CONTENT', messageId, delta })
      events.push({ type: 'TEXT_MESSAGE_END', messageId })
    }
    if (step.tool) {
      const toolCallId = `sample_call_${index}`
      events.push({ type: 'TOOL_CALL_START', toolCallId, toolCallName: step.tool.name })
      events.push({ type: 'TOOL_CALL_ARGS', toolCallId, delta: JSON.stringify(step.tool.args) })
      events.push({ type: 'TOOL_CALL_END', toolCallId })
      if (step.tool.result) {
        events.push({ type: 'TOOL_CALL_RESULT', toolCallId, messageId: `sample_result_${index}`, content: step.tool.result })
      }
      if (step.gate) {
        const hash = argsHash(step.tool.args)
        interrupts.push({
          ...step.gate,
          approvalId: `sample_apr_${digest(`${runId}:${toolCallId}`)}`,
          nonce: `sample_nonce_${digest(`${runId}:${toolCallId}:${hash}`, 16)}`,
          toolCallId,
          toolName: step.tool.name,
          args: step.tool.args,
          argsHash: hash,
        })
      }
    }
    events.push({ type: 'STEP_FINISHED', stepName: step.name })
  })

  events.push({ type: 'RUN_FINISHED', threadId, runId, outcome: interrupts.length ? 'interrupt' : 'success', interrupts })
  return events
}

/** Server-sent events framing AG-UI uses over HTTP: one JSON event per `data:` line. */
export function toEventStream(events: AgUiEvent[]): string {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('')
}

let previewNonceSeq = 0

/**
 * Generates a fresh illustrative nonce for each browser preview mount or reset.
 * Never reused across previews; production enforcement issues and atomically consumes
 * nonces on the server before dispatch.
 */
export function createPreviewNonce(): string {
  previewNonceSeq += 1
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `preview_nonce_${globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
  }
  return `preview_nonce_${Date.now().toString(16)}_${previewNonceSeq}`
}

export type RunPhase = 'idle' | 'connecting' | 'streaming' | 'paused' | 'finished' | 'failed' | 'cancelled' | 'cut-off'

export type TranscriptItem =
  | { kind: 'text'; id: string; text: string; done: boolean }
  | { kind: 'tool'; id: string; name: string; args: string; ended: boolean; result: string | null }

export type RunState = {
  /** Monotonic generation of the current run, used to key preview controls and ignore stale events. */
  generation: number
  phase: RunPhase
  runId: string | null
  /** Read from the stream, never assumed by the page. */
  mode: 'sample' | 'unconfirmed'
  currentStep: string | null
  steps: Array<{ name: string; done: boolean }>
  items: TranscriptItem[]
  interrupts: ApprovalRequest[]
  events: Array<{ type: string; bytes: number }>
  error: string | null
}

export const INITIAL_RUN_STATE: RunState = {
  generation: 0,
  phase: 'idle',
  runId: null,
  mode: 'unconfirmed',
  currentStep: null,
  steps: [],
  items: [],
  interrupts: [],
  events: [],
  error: null,
}

export type RunAction =
  | { type: 'start'; generation: number }
  | { type: 'reset'; generation: number }
  | { type: 'event'; generation: number; event: AgUiEvent; bytes: number }
  | { type: 'settle'; generation: number; phase: 'failed' | 'cancelled' | 'cut-off'; error?: string }

function applyRunEvent(state: RunState, event: AgUiEvent): RunState {
  switch (event.type) {
    case 'RUN_STARTED':
      return { ...state, phase: 'streaming', runId: event.runId }
    case 'CUSTOM':
      return event.name === 'starlight.model' && event.value.mode === 'sample' ? { ...state, mode: 'sample' } : state
    case 'STEP_STARTED':
      return { ...state, currentStep: event.stepName, steps: [...state.steps, { name: event.stepName, done: false }] }
    case 'STEP_FINISHED':
      return {
        ...state,
        currentStep: null,
        steps: state.steps.map((step) => (step.name === event.stepName ? { ...step, done: true } : step)),
      }
    case 'TEXT_MESSAGE_START':
      return { ...state, items: [...state.items, { kind: 'text', id: event.messageId, text: '', done: false }] }
    case 'TEXT_MESSAGE_CONTENT':
      return {
        ...state,
        items: state.items.map((item) => (item.kind === 'text' && item.id === event.messageId ? { ...item, text: item.text + event.delta } : item)),
      }
    case 'TEXT_MESSAGE_END':
      return { ...state, items: state.items.map((item) => (item.kind === 'text' && item.id === event.messageId ? { ...item, done: true } : item)) }
    case 'TOOL_CALL_START':
      return { ...state, items: [...state.items, { kind: 'tool', id: event.toolCallId, name: event.toolCallName, args: '', ended: false, result: null }] }
    case 'TOOL_CALL_ARGS':
      return {
        ...state,
        items: state.items.map((item) => (item.kind === 'tool' && item.id === event.toolCallId ? { ...item, args: item.args + event.delta } : item)),
      }
    case 'TOOL_CALL_END':
      return { ...state, items: state.items.map((item) => (item.kind === 'tool' && item.id === event.toolCallId ? { ...item, ended: true } : item)) }
    case 'TOOL_CALL_RESULT':
      return {
        ...state,
        items: state.items.map((item) => (item.kind === 'tool' && item.id === event.toolCallId ? { ...item, result: event.content } : item)),
      }
    case 'RUN_FINISHED':
      return { ...state, phase: event.interrupts.length ? 'paused' : 'finished', interrupts: event.interrupts, currentStep: null }
  }
}

export function runReducer(state: RunState, action: RunAction): RunState {
  if (action.type === 'start') return { ...INITIAL_RUN_STATE, generation: action.generation, phase: 'connecting' }
  if (action.type === 'reset') return { ...INITIAL_RUN_STATE, generation: action.generation }
  if (action.generation !== state.generation) return state
  if (action.type === 'settle') return { ...state, phase: action.phase, error: action.error ?? null, currentStep: null }
  const next = applyRunEvent(state, action.event)
  return { ...next, events: [...state.events, { type: action.event.type, bytes: action.bytes }] }
}

/** Splits a server-sent event buffer into complete `data:` frames and the unfinished remainder. */
function takeSseFrames(buffer: string): { frames: string[]; rest: string } {
  const parts = buffer.split('\n\n')
  const rest = parts.pop() ?? ''
  return { frames: parts.filter((part) => part.startsWith('data: ')).map((part) => part.slice(6)), rest }
}

export type RunControllerRefs = {
  runSeqRef: { current: number }
  controllerRef: { current: AbortController | null }
}

/**
 * Starts one scenario run bound to a monotonic generation so aborting a superseded run
 * never dispatches `cancelled`, `failed`, or late events into its replacement, and
 * pacing stops immediately at `RUN_FINISHED`.
 */
export async function executeAgentRun(options: {
  refs: RunControllerRefs
  scenario: ScenarioId
  dispatch: (action: RunAction) => void
  paceMs: number
  send: (url: string, init: RequestInit) => Promise<Response>
}): Promise<void> {
  const { refs, scenario, dispatch, paceMs, send } = options
  const seq = ++refs.runSeqRef.current
  refs.controllerRef.current?.abort()
  const abort = new AbortController()
  refs.controllerRef.current = abort
  dispatch({ type: 'start', generation: seq })
  let closed = false

  const isCurrent = () => seq === refs.runSeqRef.current

  try {
    const response = await send('/api/agent/agui', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
      body: JSON.stringify({ scenario }),
      signal: abort.signal,
    })
    if (!isCurrent()) return
    if (!response.ok || !response.body) {
      const detail = await response.json().then((body: { detail?: string }) => body.detail).catch(() => undefined)
      if (!isCurrent()) return
      dispatch({ type: 'settle', generation: seq, phase: 'failed', error: detail ?? `The studio answered ${response.status}.` })
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (!isCurrent()) return
        buffer += decoder.decode(value, { stream: !done })
        const { frames, rest } = takeSseFrames(done ? `${buffer}\n\n` : buffer)
        buffer = rest
        for (const frame of frames) {
          if (!isCurrent() || abort.signal.aborted) return
          const event = JSON.parse(frame) as AgUiEvent
          dispatch({ type: 'event', generation: seq, event, bytes: frame.length })
          if (event.type === 'RUN_FINISHED') {
            closed = true
            break
          }
          if (paceMs > 0) await new Promise((resolve) => setTimeout(resolve, paceMs))
          if (!isCurrent() || abort.signal.aborted) return
        }
        if (closed || done) break
      }
    } finally {
      reader.releaseLock()
    }
    if (!closed && isCurrent()) dispatch({ type: 'settle', generation: seq, phase: 'cut-off' })
  } catch (error) {
    if (!isCurrent()) return
    if (abort.signal.aborted) dispatch({ type: 'settle', generation: seq, phase: 'cancelled' })
    else dispatch({ type: 'settle', generation: seq, phase: 'failed', error: error instanceof Error ? error.message : 'The run could not start.' })
  } finally {
    if (refs.controllerRef.current === abort) refs.controllerRef.current = null
  }
}

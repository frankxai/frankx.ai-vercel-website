'use client'

import { useState } from 'react'
import { Check, CircleDashed, FlaskConical, Play, Square, Wrench } from 'lucide-react'
import type { ScenarioId } from '@/lib/agent-studio/sample-run'
import { ApprovalGate } from './ApprovalGate'
import { FeedbackDrawer } from './FeedbackDrawer'
import { useAgentRun, type RunPhase, type TranscriptItem } from './useAgentRun'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

type Scenario = { id: ScenarioId; label: string; prompt: string }

const PHASE_LABEL: Record<RunPhase, string> = {
  idle: 'Ready',
  connecting: 'Connecting',
  streaming: 'Running',
  paused: 'Waiting for you',
  finished: 'Finished',
  failed: 'Failed',
  cancelled: 'Stopped by you',
  'cut-off': 'Connection lost before the run finished',
}

const ANNOUNCE: Partial<Record<RunPhase, string>> = {
  connecting: 'Starting run',
  streaming: 'Run started',
  paused: 'Approval needed',
  finished: 'Run finished',
  failed: 'Run failed',
  cancelled: 'Run stopped',
  'cut-off': 'Connection lost. The run did not finish.',
}

const SETTLED: readonly RunPhase[] = ['paused', 'finished', 'failed', 'cancelled', 'cut-off']
const BUSY: readonly RunPhase[] = ['connecting', 'streaming']

function formatArgs(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    // Arguments arrive in pieces; until the last one, the text is not valid JSON.
    return raw
  }
}

function Transcript({ items, gated }: { items: TranscriptItem[]; gated: ReadonlySet<string> }) {
  return (
    <ol className="space-y-4">
      {items.map((item) =>
        item.kind === 'text' ? (
          <li key={item.id} aria-busy={!item.done} className="text-base leading-relaxed text-slate-100">
            {item.text}
          </li>
        ) : (
          <li key={item.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <Wrench className="h-4 w-4" aria-hidden />
              <span>Tool call</span>
              <code className="break-all font-mono text-emerald-300">{item.name}</code>
            </p>
            <pre className="mt-3 overflow-x-auto font-mono text-sm leading-relaxed text-slate-200">{formatArgs(item.args)}</pre>
            <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed text-slate-300">
              {item.result ?? (gated.has(item.id) ? 'Not executed. It is waiting for a decision below.' : item.ended ? 'No result received.' : 'Arguments arriving')}
            </p>
          </li>
        ),
      )}
    </ol>
  )
}

export function AgentStudio({ scenarios }: { scenarios: Scenario[] }) {
  const { state, start, stop, reset } = useAgentRun()
  const [selected, setSelected] = useState<ScenarioId>(scenarios[0].id)
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const scenario = scenarios.find((item) => item.id === selected) ?? scenarios[0]
  const busy = BUSY.includes(state.phase)
  const gated = new Set(state.interrupts.map((request) => request.toolCallId))

  function selectScenario(nextId: ScenarioId) {
    if (nextId === selected) return
    setSelected(nextId)
    setDrawerOpen(false)
    reset()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-6">
        <fieldset disabled={busy} className="rounded-2xl border border-white/10 p-5">
          <legend className="px-2 text-sm text-slate-300">Pick a job for the agent</legend>
          <div className="flex flex-wrap gap-2">
            {scenarios.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === selected}
                onClick={() => selectScenario(item.id)}
                className={`min-h-[44px] rounded-full border px-4 text-sm transition-colors disabled:opacity-60 ${focusRing} ${
                  item.id === selected ? 'border-white bg-white font-semibold text-slate-950' : 'border-white/20 text-slate-200 hover:border-white/40'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-base leading-relaxed text-white">&ldquo;{scenario.prompt}&rdquo;</p>
        </fieldset>

        <section aria-labelledby="run-title" className="rounded-2xl border border-white/10">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
            <div className="min-w-0">
              <h2 id="run-title" className="text-lg font-semibold text-white">Run</h2>
              <p className="text-sm text-slate-300">
                {PHASE_LABEL[state.phase]}
                {state.currentStep ? ` · ${state.currentStep}` : ''}
                {state.phase === 'failed' && state.error ? ` · ${state.error}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/40 px-3 text-xs font-medium text-white">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                {state.mode === 'sample' || state.phase === 'idle' ? 'Deterministic sample preview' : 'Mode unconfirmed'}
              </span>
              {busy ? (
                <button
                  type="button"
                  onClick={stop}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 px-5 text-base font-semibold text-white hover:bg-white/[0.08] ${focusRing}`}
                >
                  <Square className="h-4 w-4" aria-hidden />
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => start(selected)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-base font-semibold text-slate-950 transition-colors hover:bg-slate-200 ${focusRing}`}
                >
                  <Play className="h-4 w-4" aria-hidden />
                  {state.phase === 'idle' ? 'Run the sample' : 'Run again'}
                </button>
              )}
            </div>
          </header>

          <div className="space-y-5 p-4 sm:p-5">
            {state.phase === 'idle' ? (
              <p className="text-base leading-relaxed text-slate-300">
                Press &ldquo;Run the sample&rdquo;. The events arrive from the server in the order a live agent would
                send them; the text is scripted and the same every time.
              </p>
            ) : (
              <Transcript items={state.items} gated={gated} />
            )}
            {state.phase === 'cut-off' && <p className="text-base text-amber-200">Incomplete. The stream ended without a closing event.</p>}
            {state.interrupts.map((request) => <ApprovalGate key={`${state.generation}-${request.approvalId}`} request={request} />)}
            {SETTLED.includes(state.phase) && state.runId && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={`min-h-[44px] rounded-full border border-white/30 px-5 text-base font-semibold text-white hover:bg-white/[0.08] ${focusRing}`}
              >
                Correct this run
              </button>
            )}
          </div>
        </section>
      </div>

      <aside aria-label="Run details" className="space-y-6">
        <section aria-labelledby="steps-title" className="rounded-2xl border border-white/10 p-5">
          <h2 id="steps-title" className="text-base font-semibold text-white">Steps</h2>
          {state.steps.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">Steps appear as the run reports them.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {state.steps.map((step) => (
                <li key={step.name} className="flex items-start gap-2 text-sm text-slate-200">
                  {step.done ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> : <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />}
                  <span>{step.name}<span className="sr-only">{step.done ? ', done' : ', in progress'}</span></span>
                </li>
              ))}
            </ol>
          )}
          {state.runId && <p className="mt-4 break-all font-mono text-xs text-slate-400">{state.runId}</p>}
        </section>

        <section aria-labelledby="events-title" className="rounded-2xl border border-white/10 p-5">
          <h2 id="events-title" className="text-base font-semibold text-white">Events received</h2>
          <p className="mt-1 text-sm tabular-nums text-slate-300">{state.events.length} AG-UI events</p>
          <button
            type="button"
            aria-expanded={inspectorOpen}
            aria-controls="event-list"
            onClick={() => setInspectorOpen((open) => !open)}
            className={`mt-3 min-h-[44px] rounded-full border border-white/20 px-4 text-sm text-slate-200 hover:border-white/40 ${focusRing}`}
          >
            {inspectorOpen ? 'Hide the event list' : 'Show the event list'}
          </button>
          {inspectorOpen && (
            <ol id="event-list" className="mt-3 max-h-72 space-y-1 overflow-y-auto font-mono text-xs text-slate-300">
              {state.events.map((event, index) => (
                <li key={index} className="flex justify-between gap-3">
                  <span className="truncate">{event.type}</span>
                  <span className="shrink-0 tabular-nums text-slate-500">{event.bytes} B</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </aside>

      <p role="status" aria-live="polite" className="sr-only">{ANNOUNCE[state.phase] ?? ''}</p>
      {state.runId && <FeedbackDrawer runId={state.runId} open={drawerOpen} onClose={() => setDrawerOpen(false)} />}
    </div>
  )
}

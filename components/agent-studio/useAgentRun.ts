'use client'

import { useCallback, useEffect, useReducer, useRef } from 'react'
import type { AgUiEvent, ApprovalRequest, ScenarioId } from '@/lib/agent-studio/sample-run'

export type RunPhase = 'idle' | 'connecting' | 'streaming' | 'paused' | 'finished' | 'failed' | 'cancelled' | 'cut-off'

export type TranscriptItem =
  | { kind: 'text'; id: string; text: string; done: boolean }
  | { kind: 'tool'; id: string; name: string; args: string; ended: boolean; result: string | null }

export type RunState = {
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

const INITIAL: RunState = {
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

type Action =
  | { type: 'start' }
  | { type: 'event'; event: AgUiEvent; bytes: number }
  | { type: 'settle'; phase: 'failed' | 'cancelled' | 'cut-off'; error?: string }

function applyEvent(state: RunState, event: AgUiEvent): RunState {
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

function reducer(state: RunState, action: Action): RunState {
  if (action.type === 'start') return { ...INITIAL, phase: 'connecting' }
  if (action.type === 'settle') return { ...state, phase: action.phase, error: action.error ?? null, currentStep: null }
  const next = applyEvent(state, action.event)
  return { ...next, events: [...state.events, { type: action.event.type, bytes: action.bytes }] }
}

const PACE_MS = 45

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Splits a server-sent event buffer into complete `data:` frames and the unfinished remainder. */
function takeFrames(buffer: string): { frames: string[]; rest: string } {
  const parts = buffer.split('\n\n')
  const rest = parts.pop() ?? ''
  return { frames: parts.filter((part) => part.startsWith('data: ')).map((part) => part.slice(6)), rest }
}

/**
 * Runs one scenario against /api/agent/agui and applies its events in order. The server sends a
 * scripted run at once; events are applied with a short pause between them so the order is
 * readable, and with no pause when the visitor prefers reduced motion.
 */
export function useAgentRun() {
  const [state, dispatch] = useReducer(reducer, INITIAL)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  const stop = useCallback(() => {
    controller.current?.abort()
  }, [])

  const start = useCallback(async (scenario: ScenarioId) => {
    controller.current?.abort()
    const abort = new AbortController()
    controller.current = abort
    dispatch({ type: 'start' })
    const pace = prefersReducedMotion() ? 0 : PACE_MS
    let closed = false

    try {
      const response = await fetch('/api/agent/agui', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify({ scenario }),
        signal: abort.signal,
      })
      if (!response.ok || !response.body) {
        const detail = await response.json().then((body: { detail?: string }) => body.detail).catch(() => undefined)
        dispatch({ type: 'settle', phase: 'failed', error: detail ?? `The studio answered ${response.status}.` })
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      for (;;) {
        const { done, value } = await reader.read()
        buffer += decoder.decode(value, { stream: !done })
        const { frames, rest } = takeFrames(done ? `${buffer}\n\n` : buffer)
        buffer = rest
        for (const frame of frames) {
          if (abort.signal.aborted) throw new DOMException('Stopped', 'AbortError')
          const event = JSON.parse(frame) as AgUiEvent
          dispatch({ type: 'event', event, bytes: frame.length })
          if (event.type === 'RUN_FINISHED') closed = true
          if (pace) await new Promise((resolve) => setTimeout(resolve, pace))
        }
        if (done) break
      }
      if (!closed) dispatch({ type: 'settle', phase: 'cut-off' })
    } catch (error) {
      if (abort.signal.aborted) dispatch({ type: 'settle', phase: 'cancelled' })
      else dispatch({ type: 'settle', phase: 'failed', error: error instanceof Error ? error.message : 'The run could not start.' })
    }
  }, [])

  return { state, start, stop }
}

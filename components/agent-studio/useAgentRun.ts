'use client'

import { useCallback, useEffect, useReducer, useRef } from 'react'
import {
  executeAgentRun,
  INITIAL_RUN_STATE,
  runReducer,
  type RunPhase,
  type RunState,
  type ScenarioId,
  type TranscriptItem,
} from '@/lib/agent-studio/sample-run'

export type { RunPhase, RunState, TranscriptItem }

const PACE_MS = 45

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Runs one scenario against /api/agent/agui and applies its events in order. The server sends a
 * scripted run at once; events are applied with a short pause between them so the order is
 * readable, and with no pause when the visitor prefers reduced motion.
 */
export function useAgentRun() {
  const [state, dispatch] = useReducer(runReducer, INITIAL_RUN_STATE)
  const runSeqRef = useRef(0)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => {
    runSeqRef.current += 1
    controllerRef.current?.abort()
    controllerRef.current = null
  }, [])

  const stop = useCallback(() => {
    const seq = runSeqRef.current
    runSeqRef.current += 1
    const active = controllerRef.current
    controllerRef.current = null
    active?.abort()
    dispatch({ type: 'settle', generation: seq, phase: 'cancelled' })
  }, [])

  const reset = useCallback(() => {
    const seq = ++runSeqRef.current
    controllerRef.current?.abort()
    controllerRef.current = null
    dispatch({ type: 'reset', generation: seq })
  }, [])

  const start = useCallback(async (scenario: ScenarioId) => {
    await executeAgentRun({
      refs: { runSeqRef, controllerRef },
      scenario,
      dispatch,
      paceMs: prefersReducedMotion() ? 0 : PACE_MS,
      send: fetch,
    })
  }, [])

  return { state, start, stop, reset }
}

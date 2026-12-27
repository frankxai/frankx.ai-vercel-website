'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import { INTAKE_KEY, intakeText } from '@/lib/architect/intake'
import { JOURNEYS, type JourneyId } from '@/lib/architect/journeys'
import type { ResolvedOffer } from '@/lib/architect/offers'
import type { Draft, Entry, Question } from '@/lib/architect/schema'
import type { TurnEvent } from '@/lib/architect/turn'

import { readEvents } from './readEvents'

const SESSION_KEY = 'architect-session'

export type Problem = 'closed' | 'slow-down' | 'lost'

type Session = { journey: JourneyId; entries: Entry[]; question: Question | null; offer: ResolvedOffer | null }
const EMPTY: Session = { journey: 'job', entries: [], question: null, offer: null }

export function useArchitect() {
  const [session, setSession] = useState<Session>(EMPTY)
  const [text, setText] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [cleared, setCleared] = useState<Session | null>(null)
  const request = useRef<AbortController | null>(null)

  // Storage exists only in the browser, so the saved desk is laid out after the first paint.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = window.sessionStorage.getItem(SESSION_KEY)
        if (saved) setSession({ ...EMPTY, ...JSON.parse(saved) as Session })
      } catch {
        /* No storage: start with an empty desk. */
      }
      // Another page can link straight to a goal, unless a conversation is already open here.
      const goal = new URLSearchParams(window.location.search).get('goal')
      const journey = JOURNEYS.find(item => item.id === goal)?.id
      if (journey) setSession(now => now.entries.length ? now : { ...now, journey })
      try {
        const intake = intakeText(window.sessionStorage.getItem(INTAKE_KEY))
        window.sessionStorage.removeItem(INTAKE_KEY)
        if (intake) {
          setSession(now => ({ ...EMPTY, journey: now.entries.length ? EMPTY.journey : now.journey }))
          setText(intake)
        }
      } catch {
        /* No storage, so no other page left a text here. */
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      request.current?.abort()
    }
  }, [])

  const keep = useCallback((next: Session) => {
    setSession(next)
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
    } catch {
      /* The conversation still works; it will not survive a reload. */
    }
  }, [])

  const send = useCallback(async (message: string) => {
    const words = message.trim()
    if (!words || busy) return
    const before = session
    const entries: Entry[] = [...before.entries, { from: 'visitor', text: words }]
    const asked = before.entries.filter(entry => entry.from === 'question').length
    trackEvent(before.entries.length ? 'architect_replied' : 'architect_started', { asked, journey: before.journey })

    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setProblem(null)
    setText('')
    setSession({ ...before, entries })

    const undo = (reason: Problem) => {
      setSession(before)
      setText(words)
      setProblem(reason)
      trackEvent('architect_problem', { reason })
    }

    try {
      const response = await fetch('/api/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ journey: before.journey, entries }),
        signal: controller.signal,
      })
      if (!response.ok || !response.body) {
        undo(response.status === 503 ? 'closed' : response.status === 429 ? 'slow-down' : 'lost')
        return
      }
      let finished = false
      for await (const event of readEvents<TurnEvent>(response.body)) {
        if (event.type === 'draft') {
          setDraft(event.blueprint)
        } else if (event.type === 'question') {
          finished = true
          keep({
            journey: before.journey,
            entries: [...entries, { from: 'question', text: event.question.question }],
            question: event.question,
            offer: null,
          })
        } else if (event.type === 'blueprint') {
          finished = true
          keep({ journey: before.journey, entries: [...entries, { from: 'blueprint', blueprint: event.blueprint }], question: null, offer: event.offer })
          trackEvent('architect_blueprint', { asked, offer: event.offer.id })
        }
      }
      if (!finished) undo('lost')
    } catch {
      if (!controller.signal.aborted) undo('lost')
    } finally {
      if (request.current === controller) {
        request.current = null
        setBusy(false)
        setDraft(null)
      }
    }
  }, [busy, keep, session])

  const startOver = useCallback(() => {
    request.current?.abort()
    request.current = null
    setBusy(false)
    setDraft(null)
    setProblem(null)
    setText('')
    setCleared(session)
    keep({ ...EMPTY, journey: session.journey })
  }, [keep, session])

  // One press clears a page the visitor may not have saved, so it can be undone until they start another.
  const bringBack = cleared && !session.entries.length
    ? () => {
        keep(cleared)
        setCleared(null)
      }
    : null

  const setJourney = (journey: JourneyId) => setSession(now => ({ ...now, journey }))

  return { ...session, setJourney, text, setText, draft, busy, problem, send, startOver, bringBack }
}

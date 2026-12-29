'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { FOCUS, PRIMARY } from '@/components/resource-studio/styles'
import { trackEvent } from '@/lib/analytics'
import { clearSessionContext, readSessionContext, type SessionContext } from '@/lib/sessions/context'
import { REPLY_WORKING_DAYS, SESSION_OFFERS, formatSessionPrice, type SessionKey } from '@/lib/sessions/offers'
import { composeSessionRequest } from '@/lib/sessions/request'

const FIELD = `mt-2 block min-h-12 w-full rounded-2xl border border-white/20 bg-white/[0.05] px-4 py-3 text-base leading-7 text-white placeholder:text-white/50 ${FOCUS}`
const LABEL = 'font-medium text-white'
const HINT = 'mt-1 text-sm leading-6 text-white/70'

const ASK: Record<SessionKey, { about: string; aboutHint: string; question: string; questionHint: string }> = {
  mentorship: {
    about: 'Where are you now, and where do you want to go?',
    aboutHint: 'Your role, your years in it and the kind of work you want.',
    question: 'What is the one question you want answered?',
    questionHint: 'A narrow question gets a more useful answer.',
  },
  strategy: {
    about: 'What does the system or decision look like today?',
    aboutHint: 'A few sentences. Leave out client names and confidential details.',
    question: 'What do you have to decide?',
    questionHint: 'Say when you need to decide, if there is a date.',
  },
}

export function SessionRequestForm({ session }: { session: SessionKey }) {
  const offer = SESSION_OFFERS[session]
  const ask = ASK[session]
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [ackSent, setAckSent] = useState(false)
  const [context, setContext] = useState<SessionContext | null>(null)
  const [zone, setZone] = useState('Europe/Amsterdam')
  const started = useRef(false)
  const doneHeading = useRef<HTMLHeadingElement>(null)
  const errorBox = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    setContext(readSessionContext(session))
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Amsterdam')
  }, [session])

  useEffect(() => {
    if (status === 'sent') doneHeading.current?.focus()
    else if (error) errorBox.current?.focus()
  }, [status, error])

  const begin = () => {
    if (started.current) return
    started.current = true
    trackEvent('booking_started', { offer: session })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    const data = new FormData(event.currentTarget)
    const get = (name: string) => String(data.get(name) ?? '').trim()
    setStatus('sending')
    setError(null)
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: session,
          name: get('name'),
          email: get('email'),
          message: composeSessionRequest({
            about: get('about'),
            question: get('question'),
            times: get('times'),
            zone: get('zone'),
            context: context?.text,
          }),
          source: window.location.pathname,
          consent: data.get('consent') === 'on',
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.ok) {
        setStatus('idle')
        setError(
          response.status === 429
            ? 'Too many requests from this connection. Wait a minute and send it again. Your text is still here.'
            : `${result.error ?? 'Your request did not go through.'} Your text is still here.`,
        )
        return
      }
      setAckSent(Boolean(result.ackSent))
      clearSessionContext()
      setStatus('sent')
      trackEvent('intake_submitted', { intent: session })
    } catch {
      setStatus('idle')
      setError('Your request did not go through. Check your connection and send it again. Your text is still here.')
    }
  }

  if (status === 'sent') {
    return (
      <div>
        <h3 ref={doneHeading} tabIndex={-1} className="font-display text-2xl font-semibold tracking-[-0.02em] text-white rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9d8b4]">
          Your request is with Frank
        </h3>
        <p className="mt-3 max-w-[52ch] leading-7 text-white/80">
          Nothing is booked and nothing has been charged. Frank replies by email within {REPLY_WORKING_DAYS} working
          days with a time, or tells you if he is not the right person.
        </p>
        <p className="mt-3 max-w-[52ch] leading-7 text-white/80">
          {ackSent
            ? 'A confirmation with your question is in your inbox.'
            : 'The confirmation email could not be sent, but your request was received.'}
        </p>
      </div>
    )
  }

  return (
    <form method="post" onSubmit={submit} onFocus={begin} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={LABEL}>Name</label>
          <input id="name" name="name" autoComplete="name" required maxLength={200} className={FIELD} />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" spellCheck={false} required maxLength={200} className={FIELD} />
        </div>
      </div>
      <div>
        <label htmlFor="about" className={LABEL}>{ask.about}</label>
        <p id="about-hint" className={HINT}>{ask.aboutHint}</p>
        <textarea id="about" name="about" required rows={3} maxLength={900} autoComplete="off" aria-describedby="about-hint" className={`${FIELD} resize-y`} />
      </div>
      <div>
        <label htmlFor="question" className={LABEL}>{ask.question}</label>
        <p id="question-hint" className={HINT}>{ask.questionHint}</p>
        <textarea id="question" name="question" required rows={3} maxLength={900} autoComplete="off" aria-describedby="question-hint" className={`${FIELD} resize-y`} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="times" className={LABEL}>Days that suit you</label>
          <p id="times-hint" className={HINT}>Sessions are Tuesday to Thursday, 14:00 to 17:00 in Amsterdam.</p>
          <input id="times" name="times" required maxLength={200} autoComplete="off" aria-describedby="times-hint" placeholder="Wednesday 13 or 20 January…" className={FIELD} />
        </div>
        <div className="flex flex-col justify-end">
          <label htmlFor="zone" className={LABEL}>Your time zone</label>
          <input id="zone" name="zone" required maxLength={60} autoComplete="off" value={zone} onChange={(e) => setZone(e.target.value)} className={FIELD} />
        </div>
      </div>

      {context ? (
        <div className="rounded-3xl border border-white/15 p-5">
          <p className="font-medium text-white">Sent with your request</p>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-white/75">{context.text}</p>
          <button
            type="button"
            onClick={() => {
              clearSessionContext()
              setContext(null)
            }}
            className={`mt-2 min-h-11 rounded text-sm text-white underline underline-offset-4 ${FOCUS}`}
          >
            Take this off
          </button>
        </div>
      ) : null}

      <label className="flex cursor-pointer items-start gap-3 leading-7 text-white/80">
        <input type="checkbox" name="consent" required className={`mt-1.5 h-5 w-5 shrink-0 accent-[#e9d8b4] ${FOCUS}`} />
        <span>
          FrankX may use these details to answer my request, as described in the{' '}
          <Link href="/legal/privacy" className={`rounded underline underline-offset-4 ${FOCUS}`}>privacy policy</Link>.
        </span>
      </label>

      {error ? (
        <p ref={errorBox} tabIndex={-1} role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-400/10 p-4 leading-7 text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9d8b4]">
          {error}
        </p>
      ) : null}

      <div>
        <button type="submit" disabled={status === 'sending'} className={PRIMARY}>
          {status === 'sending' ? 'Sending…' : 'Request this session'}
        </button>
        <p className={`${HINT} mt-3 max-w-[52ch]`}>
          {formatSessionPrice(offer)}, paid by invoice after Frank confirms a time. Sending this costs nothing.
        </p>
      </div>
    </form>
  )
}

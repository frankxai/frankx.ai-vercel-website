'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'

import { CONTACT_EMAIL, minutesOf, OFFERS, priceOf, requestMail, type SessionKey } from '../../lib/resource-studio/offers.ts'
import { clearSessionContext, readSessionContext, type SessionContext } from '../../lib/sessions/context.ts'
import { REPLY_WORKING_DAYS } from '../../lib/sessions/offers.ts'
import { SPRINT, sprintPrice } from '../../lib/sessions/sprint.ts'
import { useHost } from './parts.tsx'

const MAX = 1900
const MAX_ATTACHED = 1400

export type Way = 'unsure' | 'session' | 'sprint'

/**
 * One question, on both hosts. frankx.ai sends it to the intake endpoint, so it also asks for a
 * name and an address to answer to. The private host has no endpoint and opens an email draft.
 */
export function Request({ session, letter, way, onWay }: { session: SessionKey; letter?: string; way: Way; onWay: (w: Way) => void }) {
  const { track, send, sprintOpen } = useHost()
  const offer = OFFERS[session]
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mail' | 'declined'>('idle')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(true)
  const [context, setContext] = useState<SessionContext | null>(null)
  const [zone, setZone] = useState('')
  const started = useRef(false)
  const [draft, setDraft] = useState('')
  const outcome = useRef<HTMLParagraphElement>(null)
  const [skipLetter, setSkipLetter] = useState(false)
  const attached = [skipLetter ? undefined : letter, context?.text].filter(Boolean).join('\n\n').slice(0, MAX_ATTACHED) || undefined
  const choosing = session === 'strategy' && sprintOpen
  const WAYS: ReadonlyArray<{ id: Way; label: string }> = [
    { id: 'unsure', label: 'Tell me which fits' },
    { id: 'session', label: `Session, ${priceOf('strategy').split(' ')[0]}` },
    { id: 'sprint', label: `${SPRINT.name}, ${sprintPrice()}` },
  ]
  const wants = choosing ? WAYS.find((w) => w.id === way)!.label : undefined

  useEffect(() => {
    setContext(readSessionContext(session))
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '')
  }, [session])
  useEffect(() => {
    if (error || status === 'sent' || status === 'declined') outcome.current?.focus()
  }, [error, status])

  const begin = () => {
    if (started.current) return
    started.current = true
    track('booking_started', { offer: session })
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    if (!send) {
      window.location.href = requestMail(session, get('question'), attached, wants)
      setStatus('mail')
      return
    }
    setError('')
    // Without permission nothing is sent or stored here. The visitor can still write to me directly.
    if (data.get('consent') !== 'on') {
      setDraft(requestMail(session, get('question'), attached, wants))
      setStatus('declined')
      outcome.current?.focus()
      return
    }
    setStatus('sending')
    const result = await send({
      session,
      name: get('name'),
      email: get('email'),
      question: get('question'),
      zone,
      consent: true,
      wants,
      attached,
    })
    if (!result.ok) {
      setStatus('idle')
      setError(`${result.error} Your text is still here.`)
      return
    }
    setConfirmed(result.confirmed)
    clearSessionContext()
    setStatus('sent')
    track('intake_submitted', { intent: session })
  }

  return (
    <section id="request" className="rs-request" aria-labelledby="request-title">
      <div>
        <h2 id="request-title">{offer.request.title}</h2>
        <dl className="rs-facts">
          <div>
            <dt>Reply</dt>
            <dd>Within {REPLY_WORKING_DAYS} working days</dd>
          </div>
          {choosing && way === 'sprint' ? (
            <>
              <div>
                <dt>Sprint</dt>
                <dd>{SPRINT.cases} of your cases, {SPRINT.workingDays} working days</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>
                  {sprintPrice()} {SPRINT.priceNote}
                </dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>By invoice, after you approve the scope in writing</dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt>Session</dt>
                <dd>{minutesOf(session)} minutes, by video</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{choosing && way === 'unsure' ? `${priceOf('strategy')} for a session, ${sprintPrice()} ${SPRINT.priceNote} for a sprint` : priceOf(session)}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>By invoice, after we agree a time</dd>
              </div>
            </>
          )}
        </dl>
      </div>
      {status === 'sent' ? (
        <p ref={outcome} tabIndex={-1} className="rs-sent" role="status">
          <strong>I have your message.</strong>
          Nothing is booked and nothing has been charged.{' '}
          {confirmed ? 'A confirmation is in your inbox.' : 'The confirmation email could not be sent, but your message arrived.'}
        </p>
      ) : (
        <form onSubmit={submit} onFocus={begin} method="post">
          {letter && !skipLetter && (
            <div className="rs-attached rs-attached-letter">
              <p>
                <strong>Your letter, sent with it</strong>
                {letter}
              </p>
              <button type="button" className="rs-quiet" onClick={() => setSkipLetter(true)}>
                Leave this out
              </button>
            </div>
          )}
          {choosing && (
            <fieldset className="rs-wants">
              <legend>What are you asking for?</legend>
              <div className="rs-choices">
                {WAYS.map((w) => (
                  <label key={w.id}>
                    <input type="radio" name="way" value={w.id} checked={way === w.id} onChange={() => onWay(w.id)} />
                    <span>{w.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label>
            <span>{offer.request.label}</span>
            <small id="request-hint">{offer.request.hint}</small>
            <textarea name="question" rows={6} required maxLength={MAX} autoComplete="off" aria-describedby="request-hint" />
          </label>
          {send && (
            <div className="rs-two">
              <label>
                <span>Your name</span>
                <input name="name" required maxLength={200} autoComplete="name" />
              </label>
              <label>
                <span>Your email</span>
                <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
              </label>
            </div>
          )}
          {context && (
            <div className="rs-attached">
              <p>
                <strong>Your result, sent with it</strong>
                {context.text}
              </p>
              <button
                type="button"
                className="rs-quiet"
                onClick={() => {
                  clearSessionContext()
                  setContext(null)
                }}
              >
                Leave this out
              </button>
            </div>
          )}
          {send && (
            <label className="rs-consent">
              <input
                type="checkbox"
                name="consent"
                aria-describedby={status === 'declined' ? 'request-declined' : undefined}
                onChange={() => status === 'declined' && setStatus('idle')}
              />
              <span>
                FrankX may use this to answer me, as the{' '}
                <a href="/legal/privacy" className="rs-text-link">
                  privacy policy
                </a>{' '}
                says.
              </span>
            </label>
          )}
          {status === 'declined' && (
            <p ref={outcome} tabIndex={-1} role="alert" id="request-declined" className="rs-error">
              <strong>Nothing was sent.</strong> I need your permission to store your message and answer it. Tick the box and send it again, or{' '}
              <a href={draft} className="rs-text-link">
                open it as your own email
              </a>{' '}
              to {CONTACT_EMAIL}. Your text is still here.
            </p>
          )}
          {error && (
            <p ref={outcome} tabIndex={-1} role="alert" className="rs-error">
              {error}
            </p>
          )}
          <div className="rs-actions rs-needs-js">
            <button type="submit" className="rs-button" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : send ? offer.request.send : 'Open it as an email'}
            </button>
            <p className="rs-note" role="status">
              {status === 'mail'
                ? 'Your email app has the draft. Send it from there.'
                : send
                  ? zone
                    ? `I also receive your time zone: ${zone}.`
                    : ''
                  : 'You can still change it before you send it.'}
            </p>
          </div>
          <noscript>
            <p className="rs-note">
              Without JavaScript, write to <a href="mailto:frank@frankx.ai">frank@frankx.ai</a>.
            </p>
          </noscript>
        </form>
      )}
    </section>
  )
}

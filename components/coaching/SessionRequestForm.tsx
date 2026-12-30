'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'
import Link from 'next/link'

import { PRIVATE_SESSION } from '@/data/private-session'
import { trackEvent } from '@/lib/analytics'
import { clearSpamCheck, SPAM_CHECK_FIELD, SPAM_CHECK_LABEL } from '@/lib/intake-spam-check'

const FIELD =
  'mt-2 w-full rounded-xl border border-white/25 bg-white/[0.04] px-4 py-3 text-base text-white outline-none placeholder:text-white/50 focus-visible:border-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/60'

const DROPPED = 'The connection dropped. Your text is still here. Please try again, or write to frank@frankx.ai.'

/** Sends a session request through the shared intake endpoint. It takes no payment. */
export function SessionRequestForm(): ReactElement {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [ackSent, setAckSent] = useState(false)
  const [error, setError] = useState('')
  const question = useRef<HTMLTextAreaElement>(null)
  const started = useRef('')
  const outcome = useRef<HTMLDivElement>(null)

  // The list of decisions further up starts the text for the reader.
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const ask = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-decision]')?.dataset.decision : undefined
      const field = question.current
      if (!ask || !field) return
      // Only an empty field or our own untouched line is replaced, never what the reader wrote.
      if (field.value.trim() && field.value !== started.current) return
      started.current = `${ask} `
      field.value = started.current
    }
    document.addEventListener('click', pick)
    return () => document.removeEventListener('click', pick)
  }, [])

  useEffect(() => {
    if (status === 'done') outcome.current?.focus()
  }, [status])

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setError('')
    const form = e.currentTarget
    const data = new FormData(form)
    const text = (k: string) => String(data.get(k) ?? '').trim()
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: 'general',
          name: text('name'),
          email: text('email'),
          company: text('company'),
          message: `${PRIVATE_SESSION.name}, ${PRIVATE_SESSION.price}.\n\nThe decision: ${text('question')}`,
          website: text(SPAM_CHECK_FIELD),
          source: PRIVATE_SESSION.path,
          consent: data.get('consent') === 'on',
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; ackSent?: boolean; error?: string; code?: string }
      if (!res.ok || !json.ok) {
        clearSpamCheck(form, json.code)
        setError(json.error || 'That did not go through. Your text is still here. Please try again, or write to frank@frankx.ai.')
        setStatus('idle')
        return
      }
      setAckSent(Boolean(json.ackSent))
      setStatus('done')
      trackEvent('private_session_requested')
    } catch {
      setError(DROPPED)
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div ref={outcome} tabIndex={-1} role="status" className="outline-none">
        <h3 className="font-display text-3xl font-medium tracking-tight text-white">I have your request.</h3>
        <p className="mt-4 text-lg leading-relaxed text-white/75">
          Nothing is booked yet and you have not been charged. I reply within {PRIVATE_SESSION.within} with a time, or tell you if I am the wrong person.
          {ackSent ? ' A confirmation is on its way to your inbox.' : ''}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={send} className="space-y-6">
      <label className="block text-base font-medium text-white">
        The decision, and what you know so far
        <textarea
          ref={question}
          name="question"
          required
          rows={6}
          maxLength={3000}
          placeholder="What you have to decide, by when, and what is already on the table."
          className={FIELD}
        />
      </label>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-base font-medium text-white">
          Name
          <input name="name" required maxLength={200} autoComplete="name" className={FIELD} />
        </label>
        <label className="block text-base font-medium text-white">
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} className={FIELD} />
        </label>
      </div>
      <label className="block text-base font-medium text-white">
        Company <span className="font-normal text-white/65">(optional)</span>
        <input name="company" maxLength={200} autoComplete="organization" className={FIELD} />
      </label>
      <div className="hidden" aria-hidden>
        <label>
          {SPAM_CHECK_LABEL}
          <input name={SPAM_CHECK_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex items-start gap-3 text-base text-white/75">
        <input id="session-consent" name="consent" type="checkbox" required className="mt-0.5 h-6 w-6 shrink-0 accent-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-400" />
        <p>
          <label htmlFor="session-consent" className="cursor-pointer">Frank may store this to answer me.</label>{' '}
          <Link href="/legal/privacy" className="underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            Privacy policy
          </Link>
        </p>
      </div>
      {error && <p role="alert" className="text-base text-[#ffb4a2]">{error}</p>}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex min-h-[52px] items-center rounded-full bg-emerald-500 px-8 text-base font-semibold text-void outline-none transition-colors duration-150 hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-void disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : 'Send the request'}
      </button>
      <p className="text-base text-white/65">Sending is free. You pay after we have agreed a time.</p>
    </form>
  )
}

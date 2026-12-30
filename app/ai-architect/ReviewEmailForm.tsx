'use client'

import { useId, useState, type FormEvent } from 'react'

import type { ReviewAnswers } from '@/lib/ai-architect/decisions'
import { FIELD_GUIDE } from '@/lib/field-guide'
import { SPAM_CHECK_FIELD, SPAM_CHECK_LABEL } from '@/lib/intake-spam-check'
import { trackCheckoutStart, trackWaitlistJoin } from '@/lib/track'
import { getInboundUtm } from '@/lib/utm'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void'

type State = 'idle' | 'sending' | 'sent' | 'sent-once' | 'error'

export default function ReviewEmailForm({ answers }: { answers: ReviewAnswers | null }) {
  const emailId = useId()
  const noteId = useId()
  const errorId = useId()
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<State>('idle')
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError('')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          website,
          listType: 'architecture-review',
          source: 'ai-architect-review',
          review: answers,
          ...getInboundUtm(),
        }),
      })
      const data = (await response.json().catch(() => ({}))) as {
        error?: string
        duplicate?: boolean
        followUps?: boolean
        welcomeSent?: boolean
      }
      if (!response.ok || !data.welcomeSent) {
        // Autofill can fill the hidden field for a real person, and the server then drops the
        // signup. Empty it so the next try works.
        setWebsite('')
        throw new Error(data.error || 'The email could not be sent. Please try again.')
      }
      trackWaitlistJoin({ product: 'architecture-review', source: 'ai-architect-review' }, data)
      setState(data.followUps ? 'sent' : 'sent-once')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The email could not be sent. Please try again.')
      setState('error')
    }
  }

  const sent = state === 'sent' || state === 'sent-once'

  return (
    <section
      aria-labelledby={`${emailId}-title`}
      className="mt-6 rounded-2xl border border-emerald-300/25 bg-emerald-400/[0.04] p-6 sm:p-8"
    >
      <h3 id={`${emailId}-title`} className="text-xl font-semibold text-white">
        {sent
          ? 'Your email is on its way'
          : answers
            ? 'Get this result and the steps to close it by email'
            : 'Get the four checks and their fixes by email'}
      </h3>
      <div role="status">
        {state === 'sent' ? (
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Check your inbox. If nothing arrives in a few minutes, look in the spam folder. Three more
            emails follow, on day 2, day 5 and day 9.
          </p>
        ) : null}
        {state === 'sent-once' ? (
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Check your inbox. If nothing arrives in a few minutes, look in the spam folder. This is one
            email. Nothing else changes about the emails you get from me.
          </p>
        ) : null}
      </div>
      {sent ? (
        FIELD_GUIDE.checkoutUrl ? (
          <p className="mt-5 border-t border-white/10 pt-5 leading-7 text-slate-300">
            For the full set of templates and a finished example, see the{' '}
            <a
              href={FIELD_GUIDE.checkoutUrl}
              onClick={() => trackCheckoutStart({ product: 'field-guide', price_band: '50-199' })}
              className={`rounded-sm text-emerald-300 underline underline-offset-4 ${FOCUS_RING}`}
            >
              {FIELD_GUIDE.name}, {FIELD_GUIDE.price}
            </a>
            .
          </p>
        ) : null
      ) : (
        <>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            {answers
              ? 'You get your four answers with the first thing to fix'
              : 'You get the four checks with a fix for each'}
            , then three short emails: a test for the trust boundary, two numbers to measure, and one
            page to write the decision down.
          </p>
          <form onSubmit={submit} className="mt-6">
            <label htmlFor={emailId} className="block text-sm font-medium text-slate-200">
              Email address
            </label>
            <div className="mt-2 flex max-w-xl flex-col gap-3 sm:flex-row">
              <input
                id={emailId}
                type="email"
                name="email"
                required
                maxLength={254}
                autoComplete="email"
                spellCheck={false}
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby={error ? `${errorId} ${noteId}` : noteId}
                className={`min-h-11 w-full min-w-0 rounded-full border border-white/20 bg-black/30 px-5 text-base text-white placeholder:text-slate-500 ${FOCUS_RING}`}
              />
              <button
                type="submit"
                disabled={state === 'sending'}
                className={`min-h-11 shrink-0 rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-100 disabled:opacity-60 ${FOCUS_RING}`}
              >
                {state === 'sending' ? 'Sending…' : answers ? 'Email me the result' : 'Email me the checks'}
              </button>
            </div>
            <div className="hidden" aria-hidden="true">
              <label>
                {SPAM_CHECK_LABEL}
                <input
                  type="text"
                  name={SPAM_CHECK_FIELD}
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
            </div>
            <p id={errorId} role="alert" className={error ? 'mt-3 text-sm text-amber-400' : undefined}>
              {error}
            </p>
            <p id={noteId} className="mt-4 max-w-2xl text-sm leading-6 text-slate-400">
              Four emails over nine days, then they stop. The last one names my paid work. The first
              three have a link that stops the rest, and this does not add you to the newsletter.{' '}
              <a href="/privacy" className={`rounded-sm underline underline-offset-4 hover:text-white ${FOCUS_RING}`}>
                Privacy
              </a>
            </p>
          </form>
        </>
      )}
    </section>
  )
}

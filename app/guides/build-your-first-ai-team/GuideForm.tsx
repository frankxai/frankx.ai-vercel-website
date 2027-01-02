'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import { AI_TEAM_GUIDE } from '@/lib/ai-team-guide/guide'
import { SPAM_CHECK_FIELD, SPAM_CHECK_LABEL } from '@/lib/intake-spam-check'
import { trackWaitlistJoin } from '@/lib/track'
import { getInboundUtm } from '@/lib/utm'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-void'
const LINK = `rounded-sm underline underline-offset-4 hover:text-white ${FOCUS_RING}`
const FAILED = 'The email could not be sent. Please try again.'

interface Sent {
  followUps: boolean
  /** They ticked the box, but this address was already on file, so nothing changed. */
  newsletterUnchanged: boolean
}

export default function GuideForm() {
  const id = useId()
  const [email, setEmail] = useState('')
  const [newsletter, setNewsletter] = useState(false)
  const [website, setWebsite] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<Sent | null>(null)
  const [error, setError] = useState('')
  const result = useRef<HTMLDivElement>(null)

  // The form disappears after sending, so move focus to what replaced it.
  useEffect(() => {
    if (sent) result.current?.focus()
  }, [sent])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    setSending(true)
    setError('')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          website,
          newsletter,
          listType: 'ai-team-guide',
          // Stored with the contact, so the record shows whether the box was ticked.
          source: newsletter ? 'ai-team-guide-with-newsletter' : 'ai-team-guide',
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
        throw new Error(data.error || FAILED)
      }
      trackWaitlistJoin({ product: 'ai-team-guide', source: 'ai-team-guide' }, data)
      setSent({
        followUps: Boolean(data.followUps),
        newsletterUnchanged: newsletter && Boolean(data.duplicate),
      })
    } catch (cause) {
      setError(cause instanceof TypeError || !(cause instanceof Error) ? FAILED : cause.message)
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div ref={result} tabIndex={-1} role="status" className="max-w-xl outline-none">
        <h2 className="font-display text-2xl font-semibold text-white">Your guide is on its way.</h2>
        <p className="mt-3 leading-7 text-slate-300">
          You can also open it now. Start with page 3 and choose the job.
          {sent.followUps
            ? ' Two more emails follow, on day 2 and day 5.'
            : ' This request does not change the other emails you get from me.'}
        </p>
        <a
          href={AI_TEAM_GUIDE.file}
          className={`mt-5 inline-flex min-h-12 items-center rounded-full bg-white px-7 font-semibold text-slate-950 transition-colors hover:bg-emerald-100 ${FOCUS_RING}`}
        >
          Open the guide (PDF)
        </a>
        {sent.newsletterUnchanged ? (
          <p className="mt-5 leading-7 text-slate-300">
            Your address was already on file, so your newsletter choice did not change. You can switch
            it on{' '}
            <a href="/newsletter/preferences" className={`text-emerald-300 ${LINK}`}>
              in your email preferences
            </a>
            .
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="max-w-xl">
      <label htmlFor={`${id}-email`} className="block text-sm font-medium text-slate-200">
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          spellCheck={false}
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby={error ? `${id}-error ${id}-note` : `${id}-note`}
          className={`min-h-12 w-full min-w-0 rounded-full border border-white/25 bg-black/30 px-5 text-base text-white placeholder:text-slate-500 ${FOCUS_RING}`}
        />
        <button
          type="submit"
          disabled={sending}
          className={`min-h-12 shrink-0 rounded-full bg-white px-7 font-semibold text-slate-950 transition-colors hover:bg-emerald-100 disabled:opacity-60 ${FOCUS_RING}`}
        >
          {sending ? 'Sending…' : 'Send me the guide'}
        </button>
      </div>
      <p id={`${id}-error`} role="alert" className={error ? 'mt-3 text-sm text-amber-400' : undefined}>
        {error}
      </p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[15px] leading-6 text-slate-300">
        <input
          type="checkbox"
          name="newsletter"
          checked={newsletter}
          onChange={(event) => setNewsletter(event.target.checked)}
          className={`h-5 w-5 shrink-0 accent-emerald-400 ${FOCUS_RING}`}
        />
        Also send me Frontier Intelligence, my Friday newsletter.
      </label>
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
      <p id={`${id}-note`} className="mt-3 text-sm leading-6 text-slate-400">
        You get the guide now and two emails over five days. The last one names my paid work. Each of
        the first two has a link that stops the rest.{' '}
        <a href="/privacy" className={LINK}>
          Privacy
        </a>
      </p>
    </form>
  )
}

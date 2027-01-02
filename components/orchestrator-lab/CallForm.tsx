'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'

import { trackEvent } from '@/lib/analytics'
import { allowsAnalyticsMeasurement } from '@/lib/analytics-policy'
import { getInboundUtm } from '@/lib/utm'

const FIELD =
  'mt-2 w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-base text-white outline-none placeholder:text-white/45 focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white'

/** Hidden from people and meant for bots. Not called "website", because browsers fill that in for real visitors. */
const TRAP = 'leave_blank'

/**
 * Adds the campaign that brought the reader, so the enquiry email says which ad or post worked.
 * Left out when the browser asks not to be measured, as in PrivacySafeAnalytics.
 */
function withCampaign(path: string): string {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (!allowsAnalyticsMeasurement(doNotTrack, globalPrivacyControl)) return path
  const query = new URLSearchParams({ ...getInboundUtm() }).toString()
  return query ? `${path}?${query}` : path
}

/** Sends a call request through the site's existing contact endpoint. */
export function CallForm(): ReactElement {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [ackSent, setAckSent] = useState(false)
  const [error, setError] = useState('')
  const job = useRef<HTMLTextAreaElement>(null)
  const started = useRef('')

  // The job list further up starts the text for the reader.
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const name = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-job]')?.dataset.job : undefined
      const field = job.current
      if (!name || !field) return
      // Only an empty field or our own untouched text is replaced, never what the reader wrote.
      if (field.value.trim() && field.value !== started.current) return
      started.current = `I’d hand over: ${name.toLowerCase()}. `
      field.value = started.current
    }
    document.addEventListener('click', pick)
    return () => document.removeEventListener('click', pick)
  }, [])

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
          message: `Orchestrator Lab, request for a 20-minute call.\n\nThe job: ${text('job')}`,
          website: text(TRAP),
          source: withCampaign('/orchestrator-lab'),
          consent: data.get('consent') === 'on',
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; ackSent?: boolean; error?: string }
      // The endpoint answers "ok" without `ackSent` when the hidden field was filled, and drops the request.
      const dropped = json.ok && json.ackSent === undefined
      if (!res.ok || !json.ok || dropped) throw new Error((!dropped && json.error) || 'That did not go through. Please press the button again, or write to frank@frankx.ai.')
      setAckSent(Boolean(json.ackSent))
      setStatus('done')
      trackEvent('orchestrator_lab_call_requested')
    } catch (err) {
      // Autofill can fill the hidden field for a real person. Empty it, so that sending again works.
      const trap = form.elements.namedItem(TRAP)
      if (trap instanceof HTMLInputElement) trap.value = ''
      setError(err instanceof TypeError || !(err instanceof Error) ? 'The connection dropped. Please try again, or write to frank@frankx.ai.' : err.message)
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div role="status">
        <h3 className="text-3xl font-medium tracking-tight text-white">Your request is in.</h3>
        <p className="mt-4 text-[17px] leading-relaxed text-white/75">
          {ackSent ? 'A confirmation is on its way to your inbox. ' : ''}Frank writes back with a few times for the call, usually within two working days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={send} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-[15px] font-medium text-white">
          Name
          <input name="name" required maxLength={200} autoComplete="name" className={FIELD} />
        </label>
        <label className="block text-[15px] font-medium text-white">
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} className={FIELD} />
        </label>
      </div>
      <label className="block text-[15px] font-medium text-white">
        Company or trade name
        <input name="company" required maxLength={200} autoComplete="organization" className={FIELD} />
      </label>
      <label className="block text-[15px] font-medium text-white">
        Which process do you want to build for?
        <textarea ref={job} name="job" required rows={4} maxLength={3000} placeholder="For example: we send about 40 quotes a month and I check every one myself." className={FIELD} />
      </label>
      <div className="hidden" aria-hidden>
        <label>
          Leave this field empty
          <input name={TRAP} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-white/75">
        <input name="consent" type="checkbox" required className="h-5 w-5 shrink-0 accent-white" />
        Frank may write to me about this request.
      </label>
      {error && <p role="alert" className="text-[15px] text-[#ffb4a2]">{error}</p>}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex min-h-[52px] items-center rounded-full bg-white px-8 text-base font-medium text-[#0a0a0b] outline-none transition-[background-color,transform] duration-150 hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98] disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : 'Request a 20-minute call'}
      </button>
    </form>
  )
}

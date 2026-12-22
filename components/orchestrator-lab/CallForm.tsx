'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'

import { trackEvent } from '@/lib/analytics'

/** Sent by the job picker, with the first words of the reader's brief. */
export const JOB_EVENT = 'orchestrator-lab:job'

const FIELD =
  'mt-2 w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-base text-white outline-none placeholder:text-white/45 focus-visible:border-[#f0c274] focus-visible:ring-1 focus-visible:ring-[#f0c274]'

/** Hidden from people and meant for bots. Not called "website", because browsers fill that in for real visitors. */
const TRAP = 'leave_blank'

/** Sends a call request through the site's existing contact endpoint. */
export function CallForm(): ReactElement {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [ackSent, setAckSent] = useState(false)
  const [error, setError] = useState('')
  const job = useRef<HTMLTextAreaElement>(null)
  /** What the picker last put in the field, so that it never overwrites the reader's own words. */
  const offered = useRef('')

  useEffect(() => {
    const take = (e: Event) => {
      const field = job.current
      if (!field || (field.value.trim() && field.value !== offered.current)) return
      offered.current = `${(e as CustomEvent<string>).detail} `
      field.value = offered.current
    }
    window.addEventListener(JOB_EVENT, take)
    return () => window.removeEventListener(JOB_EVENT, take)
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
          source: '/orchestrator-lab',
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
        <h3 className="font-display text-3xl font-semibold tracking-tight text-white">Your request is in.</h3>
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
        Which job would you hand over first?
        <textarea ref={job} name="job" required rows={4} maxLength={3000} placeholder="Two or three lines are enough. What is it, how often does it come back, and what goes wrong today?" className={FIELD} />
      </label>
      <div className="hidden" aria-hidden>
        <label>
          Leave this field empty
          <input name={TRAP} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-white/75">
        <input name="consent" type="checkbox" required className="h-5 w-5 shrink-0 accent-[#e9b65a]" />
        Frank may write to me about this request.
      </label>
      {error && <p role="alert" className="text-[15px] text-[#ffb4a2]">{error}</p>}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex min-h-[52px] items-center rounded-full bg-[#e9b65a] px-8 text-base font-semibold text-[#171107] outline-none transition-[background-color,transform] duration-150 hover:bg-[#f4c87a] focus-visible:ring-2 focus-visible:ring-[#f0c274] focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98] disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : 'Ask for a 20-minute call'}
      </button>
    </form>
  )
}

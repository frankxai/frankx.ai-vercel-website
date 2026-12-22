'use client'

import { useState } from 'react'
import type { FormEvent, ReactElement } from 'react'

import { trackEvent } from '@/lib/analytics'

const FIELD =
  'mt-2 w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-base text-white outline-none placeholder:text-white/45 focus-visible:border-[#f0c274] focus-visible:ring-1 focus-visible:ring-[#f0c274]'

/** Sends a call request through the site's existing contact endpoint. */
export function CallForm(): ReactElement {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [ackSent, setAckSent] = useState(false)
  const [error, setError] = useState('')

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setError('')
    const data = new FormData(e.currentTarget)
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
          message: `Orchestrator Lab, request for a 20-minute call.\n\nThe weekly job: ${text('job')}`,
          website: text('website'),
          source: '/orchestrator-lab',
          consent: data.get('consent') === 'on',
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; ackSent?: boolean; error?: string }
      if (!res.ok || !json.ok) throw new Error(json.error || 'That did not go through. Please try again, or write to frank@frankx.ai.')
      setAckSent(Boolean(json.ackSent))
      setStatus('done')
      trackEvent('orchestrator_lab_call_requested')
    } catch (err) {
      setError(err instanceof TypeError || !(err instanceof Error) ? 'The connection dropped. Please try again, or write to frank@frankx.ai.' : err.message)
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div role="status">
        <h3 className="font-display text-3xl font-semibold tracking-tight text-white">Your request is in.</h3>
        <p className="mt-4 text-[17px] leading-relaxed text-white/75">
          {ackSent ? 'A confirmation is on its way to your inbox. ' : ''}Frank replies with a few times for the call, usually within two working days.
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
        Which job do you redo every week?
        <textarea name="job" required rows={3} maxLength={3000} placeholder="Every Monday I turn last week’s call notes into a client update…" className={FIELD} />
      </label>
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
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

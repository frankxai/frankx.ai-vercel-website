'use client'

import { useEffect, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'

import { TIERS, type Tier } from '@/data/annual-tiers'
import { trackEvent } from '@/lib/analytics'

const FIELD =
  'mt-2 w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-base text-white outline-none placeholder:text-white/50 focus-visible:border-amber-300 focus-visible:ring-1 focus-visible:ring-amber-300'
const LABEL = 'block text-base font-medium text-white'

/** Hidden from people and meant for bots. Not called "website", because browsers fill that in for real visitors. */
const TRAP = 'leave_blank'
const NAMES: Record<Tier, string> = { gold: 'Gold', platinum: 'Platinum' }

/** Sends an application through the site's existing contact endpoint. */
export function ApplyForm(): ReactElement {
  const [tier, setTier] = useState<Tier>('gold')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [ackSent, setAckSent] = useState(false)
  const [error, setError] = useState('')

  // The two buttons further up choose the year for the reader.
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const name = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tier]')?.dataset.tier : undefined
      const chosen = TIERS.find((t) => t === name)
      if (chosen) setTier(chosen)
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
          intent: 'advisory',
          name: text('name'),
          email: text('email'),
          company: text('company'),
          message: `${NAMES[tier]} application.\n\nWhat should be different in a year: ${text('goal')}`,
          website: text(TRAP),
          source: `/gold-and-platinum#${tier}`,
          consent: data.get('consent') === 'on',
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; ackSent?: boolean; error?: string }
      // The endpoint answers "ok" without `ackSent` when the hidden field was filled, and drops the request.
      const dropped = json.ok && json.ackSent === undefined
      if (!res.ok || !json.ok || dropped) throw new Error((!dropped && json.error) || 'That did not go through. Please press the button again.')
      setAckSent(Boolean(json.ackSent))
      setStatus('done')
      trackEvent('annual_tier_applied', { tier })
    } catch (err) {
      // Autofill can fill the hidden field for a real person. Empty it, so that sending again works.
      const trap = form.elements.namedItem(TRAP)
      if (trap instanceof HTMLInputElement) trap.value = ''
      setError(err instanceof TypeError || !(err instanceof Error) ? 'The connection dropped. Please try again.' : err.message)
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div role="status">
        <h3 className="font-display text-3xl font-semibold tracking-tight text-white">Your application is in.</h3>
        <p className="mt-4 text-lg leading-relaxed text-white/75">
          {ackSent ? 'A confirmation is on its way to your inbox. ' : ''}I read it myself and write back within two working days with times for a call. Nothing has been charged.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={send} className="space-y-6">
      <fieldset>
        <legend className={LABEL}>Which year is this for?</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {TIERS.map((t) => (
            <label
              key={t}
              className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border border-white/20 px-4 text-base text-white has-[:checked]:border-amber-300 has-[:checked]:bg-amber-300/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber-300"
            >
              <input type="radio" name="tier" value={t} checked={tier === t} onChange={() => setTier(t)} className="h-5 w-5 shrink-0 accent-amber-300" />
              {NAMES[t]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className={LABEL}>
          Name
          <input name="name" required maxLength={200} autoComplete="name" className={FIELD} />
        </label>
        <label className={LABEL}>
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} className={FIELD} />
        </label>
      </div>
      <label className={LABEL}>
        Company, with a link if there is one
        <input name="company" required maxLength={200} autoComplete="organization" className={FIELD} />
      </label>
      <label className={LABEL}>
        What should be different in a year?
        <textarea name="goal" required rows={4} maxLength={3500} placeholder="For example: quotes go out the same day, and I know which AI tools we stop paying for." className={FIELD} />
      </label>
      <div className="hidden" aria-hidden>
        <label>
          Leave this field empty
          <input name={TRAP} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-white/75">
        <input name="consent" type="checkbox" required className="h-5 w-5 shrink-0 accent-amber-300" />
        Frank may write to me about this application.
      </label>
      {error && (
        <p role="alert" className="text-base text-[#ffb4a2]">
          {error} Your text is still here. You can also write to{' '}
          <a href="mailto:frank@frankx.ai?subject=Gold%20and%20Platinum" className="underline underline-offset-4">frank@frankx.ai</a>.
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex min-h-[52px] items-center rounded-full bg-amber-300 px-8 text-base font-semibold text-void outline-none transition-[background-color,transform] duration-150 hover:bg-amber-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-4 focus-visible:ring-offset-void active:scale-[0.98] disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : `Apply for ${NAMES[tier]}`}
      </button>
    </form>
  )
}

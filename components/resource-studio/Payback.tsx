'use client'

import { useState } from 'react'

import { minutesOf, priceOf } from '../../lib/resource-studio/offers.ts'
import { complete, MAX_INPUT, monthsLabel, payback, PAYBACK_EXAMPLE, paybackSummary, verdict, weaker, type PaybackField, type PaybackInput } from '../../lib/resource-studio/payback.ts'
import { OfferLink, useHost, WorkbookLink } from './parts.tsx'

type Draft = Record<PaybackField, number | null>
const LABEL: Record<PaybackField, string> = {
  tasks: 'Tasks a month',
  minutes: 'Minutes for each task today',
  hourly: 'Cost of one hour, in euros',
  price: 'Price of the build, in euros',
  running: 'Running cost a month, in euros',
  usable: 'Results you can use without a rewrite',
  check: 'Minutes to check one result',
}

/** The sum, live. It opens on the founder example, so the answer is there before anyone types. */
export function Payback() {
  const { track, offersOpen } = useHost()
  const [draft, setDraft] = useState<Draft>(PAYBACK_EXAMPLE)
  const [used, setUsed] = useState(false)
  const missing = !complete(draft)
  const input = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v ?? 0])) as PaybackInput
  const base = payback(input)
  const low = payback(weaker(input))
  const v = verdict(input)
  const longest = Math.max(base.months ?? 0, low.months ?? 0)
  const scale = longest <= 9 ? 12 : longest <= 18 ? 24 : longest <= 30 ? 36 : 60

  const set = (field: PaybackField, value: number) => {
    if (!used) {
      setUsed(true)
      track('resource_used', { resource: 'payback', with: 'own' })
    }
    setDraft((d) => ({ ...d, [field]: Number.isFinite(value) ? Math.min(Math.max(value, 0), MAX_INPUT) : null }))
  }
  const box = (field: PaybackField, unit = '') => (
    <span className="rs-inline">
      {unit && <span aria-hidden="true">{unit}</span>}
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        name={field}
        autoComplete="off"
        aria-label={LABEL[field]}
        style={{ width: `${Math.max(String(draft[field] ?? '').length, 2) + 0.8}ch` }}
        value={draft[field] ?? ''}
        onChange={(e) => set(field, e.target.valueAsNumber)}
      />
    </span>
  )
  const bar = (label: string, months: number | null, tone: 'good' | 'warn') => (
    <div data-tone={tone}>
      <dt>{label}</dt>
      <dd>
        <strong>{missing ? 'Not known yet' : monthsLabel(months)}</strong>
        <span className="rs-track" aria-hidden="true">
          <span data-never={months === null || months > scale || undefined} style={{ width: `${missing ? 0 : Math.min((months ?? scale) / scale, 1) * 100}%` }} />
        </span>
      </dd>
    </div>
  )

  return (
    <section className="rs-paper rs-payback" aria-labelledby="payback-title">
      <div>
        <h2 id="payback-title" className="rs-label">
          Example: an AI assistant that drafts quotes. Change any number.
        </h2>
        <p className="rs-sentence">
          We do {box('tasks')} of these a month. Each takes {box('minutes')} minutes, and an hour costs us {box('hourly', '€')}. The build costs{' '}
          {box('price', '€')}, then {box('running', '€')} a month to run.
        </p>
        <div className="rs-guess">
          <label htmlFor="payback-usable">{LABEL.usable}</label>
          <output htmlFor="payback-usable">{input.usable}%</output>
          <input id="payback-usable" type="range" min={0} max={100} step={5} value={input.usable} aria-valuetext={`${input.usable} percent`} onChange={(e) => set('usable', e.target.valueAsNumber)} />
          <p>Checking one takes {box('check')} minutes.</p>
        </div>
      </div>
      <div className="rs-payoff">
        <div role="status">
          <p className="rs-choice" data-tone={v.clear ? 'good' : 'warn'}>
            {missing ? 'One number is missing' : v.headline}
          </p>
          <p>{missing ? 'Every box needs a value. Use a guess if you do not know it yet.' : v.reason}</p>
        </div>
        <dl>
          {bar('Pays for itself in', base.months, 'good')}
          {bar('If the results are weaker', low.months, 'warn')}
        </dl>
        <p className="rs-scale" aria-hidden="true">
          <span>0</span>
          <span>{scale / 2}</span>
          <span>{scale} months</span>
        </p>
        <p className="rs-note">
          Weaker means 20 points fewer usable results and half as long again to check each one.
          {input.running === 0 && ' The running cost is set to €0. Ask the developer for the real one.'}
        </p>
      </div>
      <div className="rs-payback-end">
        <WorkbookLink book="decision" from="payback" className="rs-button">
          Download the test workbook
        </WorkbookLink>
        {offersOpen && (
          <OfferLink session="strategy" from="payback" context={missing ? undefined : () => paybackSummary(input)} className="rs-button rs-button-outline">
            Have me check these numbers
          </OfferLink>
        )}
        <p>
          {offersOpen
            ? `The workbook is free and needs no email. Asking me is free too. A session is ${minutesOf('strategy')} minutes and ${priceOf('strategy')}, with my answer in writing.`
            : 'Free, no email. It holds this sum and a sheet for your 20 cases.'}
        </p>
      </div>
    </section>
  )
}

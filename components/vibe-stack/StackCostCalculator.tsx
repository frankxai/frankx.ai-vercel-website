'use client'

import { useEffect, useId, useState } from 'react'
import { costPerChange, LINE_ITEMS, monthlyTools, stripeFees, vibeStack, type LineItem, type StackChoice } from '@/lib/vibe-coding-stack'

const LABELS: Record<LineItem, string> = {
  builder: 'App builder',
  agent: 'Coding agent',
  second: 'Second agent, for review',
  database: 'Database',
  hosting: 'Hosting',
  monitoring: 'Error tracking',
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const usdCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

function toNumber(raw: string, max: number) {
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0
}

const control =
  'mt-1.5 block w-full min-h-[44px] rounded-xl border border-white/15 bg-[#090d13] px-3 py-2 text-base text-white focus-visible:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'

function NumberField({ label, value, onChange, prefix }: { label: string; value: string; onChange: (v: string) => void; prefix?: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="text-sm text-white/75">{label}</label>
      <div className="relative">
        {prefix ? <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-white/60">{prefix}</span> : null}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${control} font-mono tabular-nums ${prefix ? 'pl-7' : ''}`}
        />
      </div>
    </div>
  )
}

const initial = vibeStack.rungs[2]

function choiceOf(preset: (typeof vibeStack.rungs)[number]['preset']): StackChoice {
  return Object.fromEntries(LINE_ITEMS.map((item) => [item, preset[item]])) as StackChoice
}

export default function StackCostCalculator() {
  const uid = useId()
  const [choice, setChoice] = useState<StackChoice>(() => choiceOf(initial.preset))
  const [hours, setHours] = useState(String(initial.preset.reviewHours))
  const [changes, setChanges] = useState(String(initial.preset.changes))
  const [rate, setRate] = useState(String(vibeStack.calculator.defaultHourlyUsd))
  const [sales, setSales] = useState('0')
  const [payments, setPayments] = useState('0')
  const [subscriptions, setSubscriptions] = useState(false)

  const activeRung = vibeStack.rungs.find((r) => LINE_ITEMS.every((item) => r.preset[item] === choice[item]))?.id

  const tools = monthlyTools(choice)
  const fees = stripeFees(toNumber(sales, 1e7), toNumber(payments, 1e6), subscriptions)
  const time = toNumber(hours, 744) * toNumber(rate, 10000)
  const total = tools + fees + time
  const perChange = costPerChange(total, toNumber(changes, 1e5))
  const parts = [
    { id: 'tools', label: 'Subscriptions', value: tools, bar: 'bg-emerald-400' },
    { id: 'fees', label: 'Stripe fees', value: fees, bar: 'bg-cyan-400' },
    { id: 'time', label: 'Your review time', value: time, bar: 'bg-white/35' },
  ]

  const summary = `${usd.format(total)} a month. ${usd.format(tools)} subscriptions, ${usd.format(fees)} Stripe fees, ${usd.format(time)} review time.${
    perChange === null ? '' : ` ${usdCents.format(perChange)} per accepted change.`
  }`
  const [announced, setAnnounced] = useState('')
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(summary), 600)
    return () => window.clearTimeout(t)
  }, [summary])

  function load(rung: (typeof vibeStack.rungs)[number]) {
    setChoice(choiceOf(rung.preset))
    setHours(String(rung.preset.reviewHours))
    setChanges(String(rung.preset.changes))
  }

  return (
    <section aria-labelledby={`${uid}-title`} className="my-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] text-white">
      <div className="p-5 sm:p-7">
        <h3 id={`${uid}-title`} className="font-display text-xl font-semibold tracking-tight sm:text-2xl">What one accepted change costs you</h3>
        <p className="mt-2 text-base leading-7 text-white/75">Start from a stage, then put in your own numbers. The hours and changes are examples.</p>
        <div role="group" aria-label="Start from a stage" className="mt-5 flex flex-wrap gap-2">
          {vibeStack.rungs.map((rung, i) => (
            <button
              key={rung.id}
              type="button"
              aria-pressed={activeRung === rung.id}
              onClick={() => load(rung)}
              className={`min-h-[44px] rounded-full border px-4 text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1117] ${
                activeRung === rung.id ? 'border-emerald-400/70 bg-emerald-500/15 text-white' : 'border-white/15 text-white/75 hover:border-white/30 hover:text-white'
              }`}
            >
              {i + 1}. {rung.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid border-t border-white/10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-5 p-5 sm:grid-cols-2 sm:p-7">
          {LINE_ITEMS.map((item) => (
            <div key={item}>
              <label htmlFor={`${uid}-${item}`} className="text-sm text-white/75">{LABELS[item]}</label>
              <select
                id={`${uid}-${item}`}
                value={choice[item]}
                onChange={(e) => setChoice((prev) => ({ ...prev, [item]: e.target.value }))}
                className={control}
              >
                {vibeStack.calculator[item].map((o) => (
                  <option key={o.id} value={o.id}>{o.usd > 0 ? `${o.label}, $${o.usd}` : o.label}</option>
                ))}
              </select>
            </div>
          ))}
          <NumberField label="Hours you spend reviewing a month" value={hours} onChange={setHours} />
          <NumberField label="What an hour is worth" value={rate} onChange={setRate} prefix="$" />
          <NumberField label="Changes you accept a month" value={changes} onChange={setChanges} />
          <details className="sm:col-span-2">
            <summary className="flex min-h-[44px] cursor-pointer items-center rounded text-base text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              Add card payments
            </summary>
            <div className="mt-3 grid gap-5 sm:grid-cols-2">
              <NumberField label="Card sales a month" value={sales} onChange={setSales} prefix="$" />
              <NumberField label="Number of payments" value={payments} onChange={setPayments} />
              <label className="flex min-h-[44px] items-center gap-3 text-base text-white/80 sm:col-span-2">
                <input type="checkbox" checked={subscriptions} onChange={(e) => setSubscriptions(e.target.checked)} className="h-5 w-5 accent-emerald-500" />
                These are subscriptions (Stripe Billing adds 0.7%)
              </label>
            </div>
          </details>
        </div>

        <div className="border-t border-white/10 bg-white/[0.02] p-5 sm:p-7 lg:border-l lg:border-t-0">
          <p className="text-sm text-white/65">Cost per accepted change</p>
          <p className="mt-1 font-mono text-4xl tabular-nums text-white sm:text-5xl">{perChange === null ? 'Add changes' : usdCents.format(perChange)}</p>
          <div aria-hidden="true" className="mt-6 flex h-3 gap-0.5 overflow-hidden rounded-full bg-white/[0.06]">
            {total > 0 ? parts.filter((p) => p.value > 0).map((p) => <div key={p.id} className={p.bar} style={{ width: `${(p.value / total) * 100}%` }} />) : null}
          </div>
          <dl className="mt-5 space-y-3">
            {parts.map((p) => (
              <div key={p.id} className="flex items-baseline justify-between gap-4 text-base">
                <dt className="flex items-center gap-2 text-white/80"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${p.bar}`} />{p.label}</dt>
                <dd className="font-mono tabular-nums text-white">{usd.format(p.value)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3 text-base">
              <dt className="font-semibold text-white">Total a month</dt>
              <dd className="font-mono tabular-nums text-white">{usd.format(total)}</dd>
            </div>
          </dl>
          <p className="mt-5 text-sm leading-6 text-white/65">
            Monthly list prices in US dollars before tax, read on {vibeStack.checkedOn}. Usage above a plan is not included. Stripe fees use US domestic card pricing.
          </p>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{announced}</p>
    </section>
  )
}

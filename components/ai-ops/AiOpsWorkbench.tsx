'use client'

import { useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

import {
  ARCHITECTURE_PROFILES,
  READINESS_ITEMS,
  REVERSAL_LABEL,
  STACK_LAYERS,
  type ProfileId,
  type ReversalCost,
} from './ai-ops-data'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4]'

const REVERSAL_ORDER: Record<ReversalCost, number> = { high: 0, medium: 1, low: 2 }

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(resetTimer.current), [])

  async function copy() {
    clearTimeout(resetTimer.current)
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
    resetTimer.current = setTimeout(() => setState('idle'), 2400)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-white/20 px-4 text-sm text-white/85 transition-colors hover:border-white/45 hover:text-white ${focusRing}`}
    >
      <span aria-live="polite">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed. Select the text instead.' : 'Copy'}
      </span>
      <span className="sr-only">: {label}</span>
    </button>
  )
}

export default function AiOpsWorkbench() {
  const reduceMotion = useReducedMotion()
  const baseId = useId()
  const [profileId, setProfileId] = useState<ProfileId>('startup')
  const [done, setDone] = useState<Record<string, boolean>>({})
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const profile = ARCHITECTURE_PROFILES.find((entry) => entry.id === profileId) ?? ARCHITECTURE_PROFILES[0]

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = ARCHITECTURE_PROFILES.length - 1
    let next = index
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return
    event.preventDefault()
    setProfileId(ARCHITECTURE_PROFILES[next].id)
    tabRefs.current[next]?.focus()
  }

  const total = READINESS_ITEMS.length
  const complete = READINESS_ITEMS.filter((item) => done[item.id]).length
  const open = READINESS_ITEMS.filter((item) => !done[item.id]).sort(
    (left, right) => REVERSAL_ORDER[left.reversal] - REVERSAL_ORDER[right.reversal],
  )
  const openHigh = open.filter((item) => item.reversal === 'high').length
  const nextUp = open.slice(0, 3)

  const verdict =
    complete === total
      ? `All ${total} are in place.`
      : openHigh > 0
        ? `${openHigh} open ${openHigh === 1 ? 'item is' : 'items are'} expensive to reverse. Start there.`
        : 'What remains is cheap to change later.'

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Architecture selector */}
      <section
        aria-labelledby={`${baseId}-profiles`}
        className="rounded-3xl border border-white/10 bg-[#0d1218] p-5 sm:p-8"
      >
        <h3 id={`${baseId}-profiles`} className="font-display text-2xl font-semibold text-white">
          Pick the architecture that fits
        </h3>
        <div role="tablist" aria-labelledby={`${baseId}-profiles`} className="mt-5 flex flex-wrap gap-2">
          {ARCHITECTURE_PROFILES.map((entry, index) => {
            const selected = entry.id === profileId
            return (
              <button
                key={entry.id}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${entry.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${entry.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setProfileId(entry.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-base transition-colors ${focusRing} ${
                  selected
                    ? 'border-[#10b981] bg-[#10b981]/15 text-white'
                    : 'border-white/15 text-white/75 hover:border-white/35'
                }`}
              >
                {entry.label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel-${profile.id}`}
          aria-labelledby={`${baseId}-tab-${profile.id}`}
          tabIndex={0}
          className={`mt-6 rounded-2xl ${focusRing}`}
        >
          <p className="text-base leading-relaxed text-white/75">{profile.fits}</p>
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {STACK_LAYERS.map((layer) => (
              <div key={layer.id} className="grid gap-x-5 gap-y-1 py-4 sm:grid-cols-[11rem_1fr]">
                <dt className="text-sm text-[#06b6d4]">
                  {layer.number}. {layer.name}
                </dt>
                <dd className="text-base leading-relaxed text-white/85">{profile.layers[layer.id]}</dd>
              </div>
            ))}
          </dl>

          <h4 className="mt-7 text-lg font-semibold text-white">First three commands</h4>
          <ul className="mt-3 space-y-4">
            {profile.commands.map((entry) => (
              <li key={entry.command}>
                <p className="text-sm text-white/65">{entry.label}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-xl bg-[#070a0d] px-4 py-3 font-mono text-sm text-white/90">
                    {entry.command}
                  </code>
                  <CopyButton text={entry.command} label={entry.label} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Readiness and reversal cost */}
      <section
        aria-labelledby={`${baseId}-readiness`}
        className="rounded-3xl border border-white/10 bg-[#0d1218] p-5 sm:p-8"
      >
        <h3 id={`${baseId}-readiness`} className="font-display text-2xl font-semibold text-white">
          Production readiness and reversal cost
        </h3>
        <p className="mt-3 text-base leading-relaxed text-white/75">
          Twelve checks a forward-deployed engineer runs before an agent takes real traffic. Tick what is true today.
          Your ticks stay in this page; nothing is stored or sent.
        </p>

        <div className="mt-6" aria-live="polite">
          <p className="font-mono text-lg text-white">
            {complete} <span className="text-white/55">of</span> {total} <span className="text-white/55">in place</span>
          </p>
          <div aria-hidden className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10">
            <span
              className="block h-full bg-[#10b981]"
              style={{
                width: `${(complete / total) * 100}%`,
                transition: reduceMotion ? 'none' : 'width 240ms ease-out',
              }}
            />
          </div>
          <p className="mt-3 text-base text-white/85">{verdict}</p>
          {nextUp.length > 0 && (
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-base leading-relaxed text-white/70">
              {nextUp.map((item) => (
                <li key={item.id}>
                  {item.label} <span className="text-white/50">({REVERSAL_LABEL[item.reversal].toLowerCase()})</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <ul className="mt-7 divide-y divide-white/10 border-y border-white/10">
          {READINESS_ITEMS.map((item) => {
            const inputId = `${baseId}-check-${item.id}`
            const layer = STACK_LAYERS.find((entry) => entry.id === item.layer)
            return (
              <li key={item.id} className="flex gap-4 py-4">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={Boolean(done[item.id])}
                  onChange={(event) => setDone((current) => ({ ...current, [item.id]: event.target.checked }))}
                  className={`mt-1 h-6 w-6 shrink-0 cursor-pointer rounded border-white/30 bg-[#070a0d] accent-[#10b981] ${focusRing}`}
                />
                <label htmlFor={inputId} className="min-w-0 cursor-pointer">
                  <span className="block text-base font-semibold text-white">{item.label}</span>
                  <span className="mt-1 block text-base leading-relaxed text-white/70">{item.why}</span>
                  <span className="mt-1.5 block text-sm text-white/55">
                    {layer ? `${layer.number}. ${layer.name}` : ''} · {REVERSAL_LABEL[item.reversal]}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

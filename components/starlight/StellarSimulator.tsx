'use client'

import { useReducedMotion } from 'framer-motion'
import { useId, useMemo, useState } from 'react'

import {
  MEMORY_TIERS,
  compileStellarPacket,
  type DropReason,
  type MemoryTier,
  type StellarWorkload,
} from '@/lib/stellar-compiler'
import {
  BOUNDARY_OPTIONS,
  BUDGET_OPTIONS,
  WORKLOAD_PRESETS,
  boundaryTarget,
  getWorkloadPreset,
  type SimulatorBoundary,
} from '@/lib/stellar-method'

const TIER_LABEL: Record<MemoryTier, string> = {
  L0: 'L0 spine',
  L1: 'L1 working set',
  L2: 'L2 vault',
  L3: 'L3 projections',
}

// Emerald and cyan only. The legend carries the tier name, so colour is never the only cue.
const TIER_COLOR: Record<MemoryTier, string> = {
  L0: '#10b981',
  L1: '#06b6d4',
  L2: 'rgba(16, 185, 129, 0.5)',
  L3: 'rgba(6, 182, 212, 0.45)',
}

const DROP_LABEL: Record<DropReason, string> = {
  'privacy-denied': 'Denied at the boundary',
  superseded: 'Superseded',
  expired: 'No longer valid',
  'not-yet-valid': 'Not valid yet',
  'over-budget': 'Over budget',
  'spine-overflow': 'Spine is full',
  invalid: 'Invalid atom',
  'duplicate-id': 'Duplicate id',
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4]'

const formatNumber = (value: number) => value.toLocaleString('en-US')

function budgetLabel(value: number): string {
  return value >= 1_000_000 ? `${value / 1_000_000}M` : `${value / 1_000}k`
}

type Option<T> = { value: T; label: string }

function Segmented<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: readonly Option<T>[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm text-white/65">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={String(option.value)} className="relative">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="inline-flex min-h-[44px] cursor-pointer select-none items-center rounded-full border border-white/15 px-4 text-base text-white/75 transition-colors hover:border-white/35 peer-checked:border-[#10b981] peer-checked:bg-[#10b981]/15 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#06b6d4]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 2400)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-white/20 px-4 text-sm text-white/85 transition-colors hover:border-white/45 hover:text-white ${focusRing}`}
    >
      <span aria-live="polite">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed. Select the text instead.' : label}
      </span>
    </button>
  )
}

export default function StellarSimulator() {
  const reduceMotion = useReducedMotion()
  const groupId = useId()
  const [workload, setWorkload] = useState<StellarWorkload>('single-coding-agent')
  const initial = getWorkloadPreset('single-coding-agent')
  const [budget, setBudget] = useState<number>(initial.defaultBudget)
  const [boundary, setBoundary] = useState<SimulatorBoundary>(initial.defaultBoundary)

  const preset = getWorkloadPreset(workload)
  const target = boundaryTarget(boundary)
  const boundaryOption = BOUNDARY_OPTIONS.find((option) => option.id === boundary)

  const packet = useMemo(
    () =>
      compileStellarPacket(preset.atoms, {
        budgetTokens: budget,
        targetBoundary: target,
        query: preset.query,
        now: preset.now,
      }),
    [preset, budget, target],
  )

  function chooseWorkload(next: StellarWorkload) {
    const nextPreset = getWorkloadPreset(next)
    setWorkload(next)
    setBudget(nextPreset.defaultBudget)
    setBoundary(nextPreset.defaultBoundary)
  }

  const denied = packet.dropped.filter((entry) => entry.reason === 'privacy-denied').length
  const enveloped = packet.included.filter((entry) => entry.enveloped).length
  const summary = `${packet.included.length} atoms shipped, ${packet.dropped.length} left out, ${formatNumber(packet.usedTokens)} of ${formatNumber(packet.budgetTokens)} tokens used.`

  const reproduce = `node --experimental-strip-types --input-type=module -e "import { compileStellarPacket } from './lib/stellar-compiler.ts'; import { getWorkloadPreset } from './lib/stellar-method.ts'; const p = getWorkloadPreset('${workload}'); console.log(compileStellarPacket(p.atoms, { budgetTokens: ${budget}, targetBoundary: '${target}', query: p.query, now: p.now }).packetHash)"`

  const barTransition = reduceMotion ? 'none' : 'width 240ms ease-out'

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0d1218] p-5 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr_1fr]">
        <Segmented
          legend="Workload"
          name={`${groupId}-workload`}
          value={workload}
          onChange={chooseWorkload}
          options={WORKLOAD_PRESETS.map((entry) => ({ value: entry.id, label: entry.label }))}
        />
        <Segmented
          legend="Context budget, in tokens"
          name={`${groupId}-budget`}
          value={budget}
          onChange={setBudget}
          options={BUDGET_OPTIONS.map((value) => ({ value, label: budgetLabel(value) }))}
        />
        <Segmented
          legend="Where the packet goes"
          name={`${groupId}-boundary`}
          value={boundary}
          onChange={setBoundary}
          options={BOUNDARY_OPTIONS.map((option) => ({ value: option.id, label: option.label }))}
        />
      </div>

      <p className="mt-5 text-base leading-relaxed text-white/70">
        {preset.summary} {boundaryOption?.receives}
      </p>

      <p className="sr-only" aria-live="polite">
        {summary}
      </p>

      {/* Token accounting */}
      <div className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="font-mono text-lg text-white">
            {formatNumber(packet.usedTokens)} <span className="text-white/55">of</span>{' '}
            {formatNumber(packet.budgetTokens)} <span className="text-white/55">tokens</span>
          </p>
          <p className="text-sm text-white/65">
            Spine {formatNumber(packet.spineBytes)} of {formatNumber(packet.spineLimitBytes)} bytes
          </p>
        </div>
        <div
          role="img"
          aria-label={`Token use by tier. ${MEMORY_TIERS.map(
            (tier) => `${TIER_LABEL[tier]} ${formatNumber(packet.perTier[tier].tokens)} tokens`,
          ).join(', ')}. Blank lines between atoms ${formatNumber(packet.separatorTokens)} tokens. ${formatNumber(packet.remainingTokens)} tokens unused.`}
          className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/10"
        >
          {MEMORY_TIERS.map((tier) => (
            <span
              key={tier}
              style={{
                width: `${packet.budgetTokens === 0 ? 0 : (packet.perTier[tier].tokens / packet.budgetTokens) * 100}%`,
                backgroundColor: TIER_COLOR[tier],
                transition: barTransition,
              }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
          {MEMORY_TIERS.map((tier) => (
            <li key={tier} className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: TIER_COLOR[tier] }} />
              {TIER_LABEL[tier]}
              <span className="font-mono text-white/90">{formatNumber(packet.perTier[tier].tokens)}</span>
            </li>
          ))}
          {/* The blank lines between atoms are charged too, so the tiers and this line add up to the total. */}
          <li className="flex items-center gap-2">
            Blank lines between atoms
            <span className="font-mono text-white/90">{formatNumber(packet.separatorTokens)}</span>
          </li>
        </ul>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        {/* Shipped */}
        <section aria-labelledby={`${groupId}-shipped`}>
          <h3 id={`${groupId}-shipped`} className="text-lg font-semibold text-white">
            Shipped to the model{' '}
            <span className="font-mono text-base font-normal text-white/60">{packet.included.length}</span>
          </h3>
          {packet.included.length === 0 ? (
            <p className="mt-3 text-base leading-relaxed text-white/70">
              Nothing in this sample may cross the {boundaryOption?.label.toLowerCase()} boundary. Choose another boundary
              to see a packet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
              {packet.included.map((entry) => (
                <li key={entry.id}>
                  <details className="group">
                    <summary
                      className={`flex min-h-[44px] cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 py-2.5 [&::-webkit-details-marker]:hidden ${focusRing}`}
                    >
                      <span aria-hidden className="text-white/50 transition-transform group-open:rotate-90">
                        &rsaquo;
                      </span>
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: TIER_COLOR[entry.tier] }}
                      />
                      <span className="font-mono text-sm text-white">{entry.id}</span>
                      <span className="text-sm text-white/60">
                        {entry.tier} · {entry.form === 'index' ? 'index entry' : 'passage'}
                        {entry.enveloped ? ' · untrusted, enveloped' : ''}
                      </span>
                      <span className="ml-auto font-mono text-sm text-white/80">{formatNumber(entry.tokens)}</span>
                    </summary>
                    <div className="pb-4">
                      <p className="text-sm text-white/60">
                        Source <span className="font-mono text-white/80">{entry.source}</span> · {entry.trust} ·{' '}
                        {entry.privacy} · score {entry.score.toFixed(3)}
                      </p>
                      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-[#070a0d] p-4 font-mono text-sm leading-relaxed text-white/85">
                        {entry.rendered}
                      </pre>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
          {enveloped > 0 && (
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Open an enveloped atom to read exactly what the model receives. The fetched text in this sample tries to
              close its own envelope and issue an instruction; the tag arrives defused.
            </p>
          )}
        </section>

        {/* Left out */}
        <section aria-labelledby={`${groupId}-dropped`}>
          <h3 id={`${groupId}-dropped`} className="text-lg font-semibold text-white">
            Left out, with the reason{' '}
            <span className="font-mono text-base font-normal text-white/60">{packet.dropped.length}</span>
          </h3>
          {packet.dropped.length === 0 ? (
            <p className="mt-3 text-base leading-relaxed text-white/70">Every atom fits and is cleared for this boundary.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
              {packet.dropped.map((entry) => (
                <li key={`${entry.id}-${entry.reason}`} className="py-3">
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-mono text-sm text-white">{entry.id}</span>
                    <span className="text-sm text-[#10b981]">{DROP_LABEL[entry.reason]}</span>
                  </p>
                  <p className="mt-1 text-sm text-white/60">{entry.detail}</p>
                </li>
              ))}
            </ul>
          )}
          {denied > 0 && (
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              {denied === 1 ? 'One atom was' : `${denied} atoms were`} stopped by privacy class before ranking, so a
              larger budget cannot bring {denied === 1 ? 'it' : 'them'} back.
            </p>
          )}
        </section>
      </div>

      {/* Attest */}
      <div className="mt-10 border-t border-white/10 pt-8">
        <h3 className="text-lg font-semibold text-white">Packet hash</h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="min-w-0 flex-1 break-all rounded-xl bg-[#070a0d] px-4 py-3 font-mono text-sm text-[#10b981]">
            {packet.packetHash}
          </code>
          <CopyButton text={packet.packetHash} label="Copy hash" />
        </div>
        <p className="mt-4 text-base leading-relaxed text-white/70">
          Run the same compile from a clone of this site&apos;s repository. It prints this hash. Needs Node 22.6 or newer.
        </p>
        <div className="mt-3 flex flex-wrap items-start gap-3">
          <pre className="min-w-0 flex-1 overflow-x-auto rounded-xl bg-[#070a0d] px-4 py-3 font-mono text-sm leading-relaxed text-white/85">
            {reproduce}
          </pre>
          <CopyButton text={reproduce} label="Copy command" />
        </div>
      </div>
    </div>
  )
}

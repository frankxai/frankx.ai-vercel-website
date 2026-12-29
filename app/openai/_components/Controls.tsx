'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type KeyboardEvent } from 'react'
import { PHASES, TRIAGE_OPTIONS, triage, type TriageInput } from '../_data/playbook'

const TABS = [
  ['/openai', 'Overview'],
  ['/openai/blueprints', 'Blueprints'],
  ['/openai/playbook', '90-day plan'],
  ['/openai/systems', 'Systems'],
] as const

export function SiteTabs() {
  const pathname = usePathname()
  return (
    <nav className="oa-nav" aria-label="Portfolio pages">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>
      ))}
    </nav>
  )
}

export function PrintButton({ label = 'Print or save PDF' }: { label?: string }) {
  return <button type="button" className="oa-link-button" onClick={() => window.print()}>{label}</button>
}

export function CopyCode({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setState('copied')
    } catch {
      setState('failed')
    }
  }
  return (
    <div className="oa-code">
      <div>
        <span>{name}</span>
        <button type="button" onClick={copy} aria-live="polite">
          {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select the text to copy' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0}><code>{code}</code></pre>
    </div>
  )
}

export function PhasePlan() {
  const [active, setActive] = useState(0)
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (active + step + PHASES.length) % PHASES.length
    setActive(next)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
  }
  return (
    <div className="oa-phases">
      <div className="oa-phase-tabs" role="tablist" aria-label="Phases" onKeyDown={onKey}>
        {PHASES.map((phase, index) => (
          <button
            key={phase.id} type="button" role="tab" id={`oa-phase-tab-${phase.id}`} aria-controls={`oa-phase-${phase.id}`}
            aria-selected={index === active} tabIndex={index === active ? 0 : -1} onClick={() => setActive(index)}
          >
            <b>{phase.days}</b><span>{phase.name}</span>
          </button>
        ))}
      </div>
      {PHASES.map((phase, index) => (
        <div key={phase.id} id={`oa-phase-${phase.id}`} role="tabpanel" aria-labelledby={`oa-phase-tab-${phase.id}`} hidden={index !== active} className="oa-phase">
          <div className="oa-phase-head"><h3>{phase.name}</h3><p>{phase.aim}</p></div>
          <div><h4>What I do</h4><ul>{phase.architect.map(item => <li key={item}>{item}</li>)}</ul></div>
          <div><h4>What the Account Director does</h4><ul>{phase.director.map(item => <li key={item}>{item}</li>)}</ul></div>
          <div className="oa-phase-out"><h4>What exists at the end</h4><p>{phase.output}</p><h4>Decision</h4><p>{phase.gate}</p></div>
        </div>
      ))}
    </div>
  )
}

export function TriageTool() {
  const [input, setInput] = useState<TriageInput>({ persona: 'process', latency: 'minutes', retention: 'zero', certainty: 'structured' })
  const result = triage(input)
  return (
    <div className="oa-triage">
      <form onSubmit={event => event.preventDefault()}>
        {(Object.keys(TRIAGE_OPTIONS) as (keyof TriageInput)[]).map(key => (
          <fieldset key={key}>
            <legend>{TRIAGE_OPTIONS[key].label}</legend>
            <div>
              {TRIAGE_OPTIONS[key].options.map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio" name={`oa-${key}`} value={value} checked={input[key] === value}
                    onChange={() => setInput(current => ({ ...current, [key]: value }) as TriageInput)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>
      <div className="oa-triage-out" aria-live="polite">
        <p>I would start with</p>
        <h3>{result.runtime}</h3>
        <p>{result.reason}</p>
        {result.warning && <p className="oa-warning">{result.warning}</p>}
        <h4>Controls to agree first</h4>
        <ul>{result.controls.map(item => <li key={item}>{item}</li>)}</ul>
        <h4>Tests before release</h4>
        <ul>{result.tests.map(item => <li key={item}>{item}</li>)}</ul>
      </div>
    </div>
  )
}

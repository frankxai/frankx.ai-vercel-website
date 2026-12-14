'use client'

import { useState, type ReactNode } from 'react'
import { quote, summarize, type Attempt } from '@/lib/astra-cost.mjs'
import styles from './astra.module.css'

const buckets = [
  ['fresh', 'Fresh input'], ['read', 'Cache reads'], ['write30', 'Writes, 30 min'],
  ['write12', 'Writes, 12 hours'], ['output', 'Billable output'],
] as const

const initial = { fresh: '272000', read: '0', write30: '0', write12: '0', output: '10000' }

const example: Attempt[] = [
  { request: { fresh: 54000, read: 216000, output: 10000 }, usable: false },
  { request: { fresh: 54600, read: 218400, output: 10000 }, usable: true },
]

function dollars(value: number) {
  return '$' + value.toFixed(7).replace(/(\.\d{2,}?)0+$/, '$1')
}

function Estimate() {
  const [values, setValues] = useState(initial)
  const [fast, setFast] = useState(false)
  const input = Number(values.fresh) + Number(values.read) + Number(values.write30) + Number(values.write12)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const totals = summarize(attempts)
  const request = {
    fresh: Number(values.fresh), read: Number(values.read), write30: Number(values.write30),
    write12: Number(values.write12), output: Number(values.output), fast,
  }
  let amount: number | undefined
  if (Object.values(values).every(value => /^\d+$/.test(value))) {
    try {
      amount = quote(request)
    } catch (error) {
      if (!(error instanceof RangeError || error instanceof TypeError)) throw error
    }
  }
  return (
    <fieldset className={styles.estimate}>
      <legend>Try a text request</legend>
      <p>Enter whole tokens in each field. Use zero for any unused category.</p>
      <div className={styles.fields}>
        {buckets.map(([key, label]) => (
          <label key={key}>{label}
            <input inputMode="numeric" value={values[key]} maxLength={10}
              onChange={event => setValues({ ...values, [key]: event.target.value })} />
          </label>
        ))}
      </div>
      <label className={styles.fast}>
        <input type="checkbox" checked={fast} onChange={event => setFast(event.target.checked)} />
        Fast processing (2×)
      </label>
      <output aria-live="polite">
        {amount === undefined ? 'Use whole numbers. Maximum input is 922,000 and maximum output is 128,000.' :
          <><strong>{dollars(amount)}</strong> USD, {input.toLocaleString('en-US')} input tokens, {input > 272000 ? 'long' : 'short'} context</>}
      </output>
      <div className={styles.actions}>
        {[272000, 272001].map(n => <button key={n} type="button" onClick={() => {
          setFast(false)
          setValues({ ...initial, fresh: String(n) })
        }}>Try {n.toLocaleString('en-US')}</button>)}
      </div>
      <small>Each example resets the other fields. Excludes media, tools and discounts.</small>
      <h3>What did a usable result cost?</h3>
      <p>Record each request once. Count a result as accepted only when it passes your checks.
        This list clears when you reload. It includes text charges only.</p>
      <div className={styles.actions}>
        {[false, true].map(usable => (
          <button type="button" key={String(usable)} disabled={amount === undefined}
            onClick={() => setAttempts(previous => [...previous, { request, usable }])}>
            {usable ? 'Add accepted' : 'Add rejected'}
          </button>
        ))}
        {attempts.length === 0
          ? <button type="button" onClick={() => setAttempts(example)}>Load the two attempts above</button>
          : <button type="button" onClick={() => setAttempts(previous => previous.slice(0, -1))}>Undo last</button>}
      </div>
      {attempts.length > 0 && <ol>{attempts.map((entry, index) => (
        <li key={index}>{entry.usable ? 'Accepted' : 'Rejected'} · {dollars(quote(entry.request))}</li>
      ))}</ol>}
      <p role="status">{attempts.length} recorded, {totals.accepted} accepted.
        {' '}Total {dollars(totals.usd)}. {totals.perAccepted === null
          ? 'Cost per accepted result is undefined.'
          : dollars(totals.perAccepted) + ' per accepted result.'}</p>
      {attempts.length > 0 && <div className={styles.actions}>
        <a download="astra-attempts.json" href={'data:application/json;charset=utf-8,' + encodeURIComponent(
          JSON.stringify({ rateDate: '2026-12-14', basis: 'Estimated text charges in USD', attempts, totals }, null, 2)
        )}>Save these estimates (.json)</a>
        <button type="button" onClick={() => setAttempts([])}>Clear list</button>
      </div>}
    </fieldset>
  )
}

function Approval() {
  const [changed, setChanged] = useState(true)
  return (
    <figure className={styles.diagram}>
      <figcaption>What happens to an approved proof?</figcaption>
      <label className={styles.fast}>
        <input type="checkbox" checked={changed} onChange={event => setChanged(event.target.checked)} />
        Edit the file after approval
      </label>
      <ol aria-live="polite">
        <li>Owner approves v6</li>
        <li>{changed ? 'Agent drafts v7' : 'File stays at v6'}</li>
        <li>{changed ? 'Return to owner' : 'Check dispatch authority'}</li>
      </ol>
      <p>{changed ? 'The approval covers v6. The new proof needs a decision.' :
        'The approved version matches. The drafting agent still has no permission to send.'}</p>
    </figure>
  )
}

function Evidence() {
  const [offset, setOffset] = useState(0)
  const fresh = 272000 + offset
  const corrected = quote({ fresh, output: 10000 })
  const changed = (fresh >= 272000 ? fresh * 16 + 600000 : fresh * 8 + 400000) / 1e6
  return (
    <figure className={styles.diagram}>
      <figcaption>Replay the boundary test</figcaption>
      <div className={styles.actions}>
        {[-1, 0, 1].map(n => (
          <button key={n} type="button" aria-pressed={offset === n} onClick={() => setOffset(n)}>
            {(272000 + n).toLocaleString('en-US')}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {corrected === changed
          ? `Both versions return ${corrected}. This input misses the error.`
          : `The changed version returns ${changed} instead of ${corrected}. This input catches the error.`}
      </output>
      <details>
        <summary>Reproduce the check</summary>
        <p>Use 10,000 output, no cache and Standard speed. Run the code above with Node.
          Each line shows input, the reference cost and the changed cost in USD.</p>
      </details>
      <details>
        <summary>What the check leaves open</summary>
        <p>Only text arithmetic is covered. A real request can reuse a different prefix,
          generate more reasoning tokens or call a paid tool. Compare its usage with the estimate.</p>
      </details>
    </figure>
  )
}

function Copy({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState('')
  return (
    <div className={styles.actions}>
      <button type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setStatus('Copied')
        } catch {
          setStatus('Select the passage above and copy it manually.')
        }
      }}>Copy {label}</button>
      <span role="status">{status}</span>
    </div>
  )
}

export default function AstraWorkbench({ chapters }: {
  chapters: { title: string; content: ReactNode; copy?: string; label: string; id: string }[]
}) {
  return (
    <article className={styles.reader}>
      <nav aria-label="Guide chapters">
        {chapters.map(({ id, label }) => <a key={id} href={'#' + id}>{label}</a>)}
      </nav>
      {chapters.map(({ id, title, content, copy }) => (
        <section key={id} aria-labelledby={id}>
          <h2 tabIndex={-1} id={id}>{title}</h2>
          {content}
          {copy && <Copy value={copy} label={id === 'skills' ? 'skill' : id === 'test' ? 'test' : id === 'effort' ? 'brief prompt' : 'recovery prompt'} />}
          {id === 'cost' && <Estimate />}
          {id === 'approval' && <Approval />}
          {id === 'test' && <Evidence />}
          {id === 'handoff' && <aside aria-label="Exercise files">
            <a href="/guides/astra/experiment-kit.json" download>Save the exercise kit (.json)</a>
          </aside>}
        </section>
      ))}
    </article>
  )
}

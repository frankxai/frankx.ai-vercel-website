'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { trackEvent } from '@/lib/analytics'
import { MONTHS as BRIEF_MONTHS } from '@/lib/decide/config'
import { brief, fromHash } from '@/lib/decide/decision'
import { minutesOf, priceOf } from '@/lib/resource-studio/offers'
import { saveSessionContext } from '@/lib/sessions/context'
import { CASES, CAUSES, EXAMPLE_CASES, EXAMPLE_MONTHS, EXAMPLE_WORK, MONTHS, monthsAt, read, score, summary, yearsLabel, type Case, type Cause, type Result, type Work } from '@/lib/twenty-cases/test'

import { NumberField } from '../resource-studio/NumberField'
import { TakeAway } from '../resource-studio/parts'
import { Ruler, Street } from './Street'

type Draft = Record<keyof Work, number | null>
const KEY = 'fx-20-case-test'
const FIELD: Record<keyof Work, string> = {
  tasks: 'Tasks a month',
  minutes: 'Minutes for each task today',
  hourly: 'Cost of one hour, in euros',
  price: 'Price of the tool, in euros',
  running: 'Running cost a month, in euros',
  check: 'Minutes to check one result',
}
const RESULT: Record<Result, { button: string; short: string }> = {
  usable: { button: 'Usable as it is', short: 'usable' },
  rewrite: { button: 'Needs a rewrite', short: 'needs a rewrite' },
  damage: { button: 'Would have done damage', short: 'would have done damage' },
}
const filled = (d: Draft): d is Work => Object.values(d).every((v) => v !== null) && [d.tasks, d.minutes, d.hourly, d.price].every((v) => v !== null && v > 0)

/** The numbers of a decision brief, opened with a link from /decide. Without a quote, the most the brief says to pay is the price. */
function fromBrief(hash: string): Work | null {
  const a = fromHash(hash)
  if (!a) return null
  const b = brief(a)
  const work = { tasks: a.tasks, minutes: a.minutes, hourly: a.hourly, price: a.price ?? b.most, running: a.running, check: b.check }
  return filled(work) ? work : null
}

export function TwentyCases({ offersOpen }: { offersOpen: boolean }) {
  const [draft, setDraft] = useState<Draft>(EXAMPLE_WORK)
  const [months, setMonths] = useState<number>(EXAMPLE_MONTHS)
  const [cases, setCases] = useState<readonly Case[]>(EXAMPLE_CASES)
  const [own, setOwn] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  /** Numbers from a brief that wait, because a test is already running here. */
  const [waiting, setWaiting] = useState<Work | null>(null)
  const first = useRef<HTMLButtonElement>(null)

  const begin = (w: Work) => {
    setDraft(w)
    setMonths(BRIEF_MONTHS)
    setCases([])
    setPicked(null)
    setOwn(true)
  }

  // The test takes days, so an own test stays in this browser until the reader clears it.
  useEffect(() => {
    trackEvent('resource_viewed', { resource: 'twenty-cases' })
    const given = fromBrief(window.location.hash)
    let running = false
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (saved && filled(saved.work) && MONTHS.includes(saved.months) && Array.isArray(saved.cases)) {
        setDraft(saved.work)
        setMonths(saved.months)
        const kept = saved.cases.filter((c: Case) => c && c.result in RESULT).slice(0, CASES)
        setCases(kept)
        setOwn(true)
        running = kept.length > 0
      }
    } catch {
      /* Storage can be blocked or old. The example is a fine start. */
    }
    if (given && running) setWaiting(given)
    else if (given) begin(given)
  }, [])
  useEffect(() => {
    if (!own || !filled(draft)) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ work: draft, months, cases }))
    } catch {
      /* The test still works, it is only not kept. */
    }
  }, [own, draft, months, cases])
  useEffect(() => {
    if (!playing) return
    if (cases.length >= EXAMPLE_CASES.length) return setPlaying(false)
    const t = setTimeout(() => setCases(EXAMPLE_CASES.slice(0, cases.length + 1)), 420)
    return () => clearTimeout(t)
  }, [playing, cases])

  const ready = filled(draft)
  const work = ready ? draft : EXAMPLE_WORK
  const s = score(cases, work, months)
  const answer = read(s, work, months)
  const done = answer.next.length > 0
  const at = picked ?? cases.length
  const last = own ? (picked !== null ? cases[picked] : cases[cases.length - 1]) : undefined
  const lastAt = picked ?? cases.length - 1

  const useBrief = (w: Work) => {
    begin(w)
    setWaiting(null)
    requestAnimationFrame(() => first.current?.focus())
  }
  const start = () => {
    setPlaying(false)
    setOwn(true)
    setCases([])
    setPicked(null)
    trackEvent('resource_used', { resource: 'twenty-cases', with: 'own' })
    requestAnimationFrame(() => first.current?.focus())
  }
  const showExample = () => {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* Nothing stored. */
    }
    setOwn(false)
    setDraft(EXAMPLE_WORK)
    setMonths(EXAMPLE_MONTHS)
    setCases(EXAMPLE_CASES)
    setPicked(null)
  }
  const record = (result: Result) => {
    setCases((c) => (picked === null ? [...c, { result }] : c.map((x, i) => (i === picked ? { result } : x))))
    if (picked !== null && result === 'usable') setPicked(null)
  }
  const because = (cause: Cause) => setCases((c) => c.map((x, i) => (i === lastAt ? { ...x, cause } : x)))
  const box = (field: keyof Work, unit = '') => (
    <span className="rs-inline">
      {unit && <span aria-hidden="true">{unit}</span>}
      <NumberField label={FIELD[field]} name={field} value={draft[field]} whole={field !== 'minutes' && field !== 'check'} room={0.8} onValue={(v) => setDraft((d) => ({ ...d, [field]: v }))} />
    </span>
  )

  // Once a test runs, the buttons sit right under the street, so each window lights in view.
  const testing = own && cases.length > 0
  const numbers = (
    <div className="tc-sum">
      <p className="rs-sentence">
        We do {box('tasks')} of these a month. Each takes {box('minutes')} minutes, and an hour costs us {box('hourly', '€')}. The tool costs {box('price', '€')}, then{' '}
        {box('running', '€')} a month. Checking one result takes {box('check')} minutes. It has to pay for itself in{' '}
        <select aria-label="Time to pay for itself" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {yearsLabel(m)}
            </option>
          ))}
        </select>
        .
      </p>
    </div>
  )

  return (
    <div className="rs tc">
      <header className="tc-head">
        <h1>Set the pass mark before you pay for the AI</h1>
        <p>
          Your own numbers say how many of {CASES} results have to be usable. Then test {CASES} real cases and see if the tool gets there.
        </p>
      </header>

      <section className="rs-paper tc-desk" aria-label="The test">
        {waiting && (
          <div className="tc-start">
            <p>
              <strong>You already have a test with {cases.length} {cases.length === 1 ? 'case' : 'cases'} here.</strong> Starting with the numbers from your brief deletes it.
            </p>
            <div>
              <button type="button" className="rs-button" onClick={() => setWaiting(null)}>
                Keep my test
              </button>
              <button type="button" className="rs-quiet" onClick={() => useBrief(waiting)}>
                Start with my brief
              </button>
            </div>
          </div>
        )}
        {!own && (
        <div className="tc-start">
          <p>
            <strong>This is an example.</strong> An invented company tests an assistant that drafts quotes for machine parts.
          </p>
          <div>
            <button type="button" className="rs-button" onClick={start}>
              Test my own tool
            </button>
            <button
              type="button"
              className="rs-quiet"
              disabled={playing}
              onClick={() => {
                setCases([])
                setPlaying(true)
                trackEvent('resource_used', { resource: 'twenty-cases', with: 'sample' })
              }}
            >
              Watch the cases come in
            </button>
          </div>
        </div>
        )}
        <div className="tc-answer" data-verdict={ready ? s.verdict : 'open'} role="status">
          <p className="tc-headline">{ready ? answer.headline : 'One number is missing'}</p>
          <p>{ready ? answer.why : 'Every box needs a value. Use a guess if you do not know it yet.'}</p>
        </div>

        <Street score={s} />

        {!testing && numbers}
        <div className="tc-record rs-needs-js">
          {own ? (
            <>
              <h2>{at < CASES ? `Case ${at + 1}: what did the tool give you?` : 'All 20 are in. Pick a case to change it.'}</h2>
              <div className="tc-choose">
                {(Object.keys(RESULT) as Result[]).map((r, i) => (
                  <button key={r} ref={i === 0 ? first : undefined} type="button" data-result={r} disabled={at >= CASES} onClick={() => record(r)}>
                    {RESULT[r].button}
                  </button>
                ))}
              </div>
              {last && last.result !== 'usable' && (
                <fieldset className="tc-why">
                  <legend>Why did case {lastAt + 1} fail? You can skip this.</legend>
                  <div className="rs-choices">
                    {CAUSES.map((c) => (
                      <label key={c}>
                        <input type="radio" name="cause" checked={last.cause === c} onChange={() => because(c)} />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </>
          ) : (
            <h2>The 20 results of the example</h2>
          )}
          <ol className="tc-row" aria-label="The 20 cases">
            {Array.from({ length: CASES }, (_, i) => {
              const c = cases[i]
              const name = `Case ${i + 1}: ${c ? RESULT[c.result].short + (c.cause ? `, ${c.cause.toLowerCase()}` : '') : 'not tested'}`
              return (
                <li key={i}>
                  {own && c ? (
                    <button type="button" data-result={c.result} aria-pressed={picked === i} aria-label={name} onClick={() => setPicked(picked === i ? null : i)}>
                      {i + 1}
                    </button>
                  ) : (
                    <span data-result={c?.result} title={name}>
                      <span aria-hidden="true">{i + 1}</span>
                      <span className="rs-sr">{name}</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
          <p className="tc-key" aria-hidden="true">
            <span data-result="usable">Usable</span>
            <span data-result="rewrite">Needs a rewrite</span>
            <span data-result="damage">Would have done damage</span>
          </p>
          {own && (
            <p className="tc-keep">
              Your test stays in this browser, so you can finish it another day.
              {cases.length > 0 && (
                <button type="button" className="rs-quiet" onClick={() => { setPicked(null); setCases((c) => c.slice(0, -1)) }}>
                  Undo the last one
                </button>
              )}
              <button type="button" className="rs-quiet" onClick={showExample}>
                Delete it and show the example
              </button>
            </p>
          )}
        </div>
        {testing && numbers}
      </section>

      {ready && done && !playing && (
        <section className="rs-paper tc-sheet" id="verdict" aria-labelledby="verdict-title">
          <div className="tc-sheet-head">
            <h2 id="verdict-title">The verdict on one page</h2>
            <p className="tc-print">
              <strong>{answer.headline}.</strong> {answer.why}
            </p>
          </div>
          {s.tested > 0 && s.mark.need !== null && (
            <div className="tc-evidence">
              <div>
                <h3>How sure {CASES} cases can be</h3>
                <Ruler score={s} />
                <p>
                  {s.usable} of {s.tested} were usable. If you tested every task you have, the share would probably land between {Math.round(s.low * 100)}% and {Math.round(s.high * 100)}% (90% confidence). At the low end the tool pays for itself in: {monthsAt(work, s.low).toLowerCase()}.
                </p>
              </div>
              {s.causes.length > 0 && (
                <div>
                  <h3>Why the others failed</h3>
                  <ul className="tc-causes">
                    {s.causes.map((c) => (
                      <li key={c.cause}>
                        <span>{c.cause}</span>
                        <span className="tc-count" aria-hidden="true">
                          {Array.from({ length: c.count }, (_, i) => (
                            <i key={i} />
                          ))}
                        </span>
                        <b>{c.count}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <div className="tc-do">
            <div>
              <h3>What to do next</h3>
              <ol>
                {answer.next.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ol>
            </div>
            {answer.terms.length > 0 && (
              <div>
                <h3>Ask for this in the contract</h3>
                <ul>
                  {answer.terms.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="tc-take">
            <TakeAway text={() => summary(cases, work, months)} filename="20-case-test.md" label="this page" onExport={() => trackEvent('resource_kept', { resource: 'twenty-cases', outcome: s.verdict === 'pass' ? 'clear' : 'needs-work' })} />
            <button type="button" className="rs-quiet" onClick={() => window.print()}>
              Print it
            </button>
          </div>
        </section>
      )}

      <section className="tc-how" aria-labelledby="how-title">
        <div className="tc-how-picture">
          <Image src="/images/books/reading-room-nilo-brio-v1.webp" alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
        </div>
        <div>
          <h2 id="how-title">Three rules keep the test fair</h2>
          <ol>
            <li>
              <h3>Take your last 20, in order</h3>
              <p>Hand-picked cases are easier than real ones. Take them as they came in, and remove names.</p>
            </li>
            <li>
              <h3>Write your own answer first</h3>
              <p>Note what you would accept before you look at the result. A fluent answer is easy to forgive.</p>
            </li>
            <li>
              <h3>Count harm on its own</h3>
              <p>A wrong price that reaches a customer is worse than ten clumsy sentences. It gets its own button.</p>
            </li>
          </ol>
          <p className="rs-note">Nilo and Brio are part of my illustrated crew.</p>
        </div>
      </section>

      {offersOpen && (
        <section className="rs-invite tc-invite" aria-labelledby="invite-title">
          <div>
            <h2 id="invite-title">Get my view on your result</h2>
            <p>I read the quote, the score and the cases that failed. Then I tell you in writing what I would do, and why.</p>
          </div>
          <div className="rs-buy">
            <Link
              href="/advisory"
              className="rs-button"
              onClick={() => {
                trackEvent('resource_offer_opened', { resource: 'twenty-cases', offer: 'strategy' })
                if (own && ready && s.tested > 0) saveSessionContext('strategy', 'twenty-cases', summary(cases, work, months))
              }}
            >
              {own && s.tested > 0 ? 'Send me this result' : 'See what you receive'}
            </Link>
            <p>
              <strong>{priceOf('strategy')}</strong>
              {minutesOf('strategy')} minutes and a written answer. Asking is free.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}

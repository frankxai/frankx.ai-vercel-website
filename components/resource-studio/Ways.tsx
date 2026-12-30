'use client'

import { useState } from 'react'

import { HORIZON_MONTHS, letterSummary, monthsAt, passMark, readLetter, SESSION_FROM, SPRINT_FROM, euro, type DecisionLetter, type Depth } from '../../lib/resource-studio/letter.ts'
import { minutesOf, priceOf } from '../../lib/resource-studio/offers.ts'
import { monthsLabel } from '../../lib/resource-studio/payback.ts'
import { afterFix, CAUSES, SPRINT, SPRINT_DAYS, SPRINT_SAMPLE, sprintPrice, usableIn, type Outcome } from '../../lib/sessions/sprint.ts'
import { Icon, useHost, WorkbookLink } from './parts.tsx'

/** The same number, three times: guessed by you, checked by me, counted on real cases. */
export function Ways({ letter, onChoose }: { letter: DecisionLetter | null; onChoose: (way: Exclude<Depth, 'free'>) => void }) {
  const { track, sprintOpen, studioOpen, host } = useHost()
  /** The 20-case test is a page of frankx.ai. The private host does not have it. */
  const test = host === 'frankx' && studioOpen
  const [copied, setCopied] = useState('')
  const r = letter && readLetter(letter, sprintOpen)
  const n = letter ? letter.usable : 12
  const seen = (way: Depth) => track('way_chosen', { way, suggested: r?.suggests === way ? 'yes' : 'no' })
  const pick = r && <p className="rs-suggest">What I would do on these numbers. {r.because}</p>
  const copy = async () => {
    if (!letter) return
    try {
      await navigator.clipboard.writeText(letterSummary(letter))
      setCopied('Copied. Paste it to whoever decides with you.')
    } catch {
      setCopied('Your browser blocked copying.')
    }
  }
  return (
    <section className="rs-ways" aria-labelledby="ways-title">
      <div className="rs-packs-head">
        <h2 id="ways-title">Everything rests on that one guess. {sprintOpen ? 'Three' : 'Two'} ways to settle it</h2>
        <p>
          The letter says <strong>{n} in 20</strong>. A session makes sense from a build of about {euro(SESSION_FROM)}
          {sprintOpen && <>, a sprint from about {euro(SPRINT_FROM)}</>}. Below that, count the cases yourself.
        </p>
      </div>
      <ol>
        <li data-suggested={r?.suggests === 'free' || undefined}>
          <p className="rs-way-n">You count it</p>
          <div>
            {r?.suggests === 'free' && pick}
            <h3>{test ? 'Score your 20 cases yourself' : 'Do it yourself with the workbook'}</h3>
            <p>
              {test
                ? 'Mark each result as you go and get a verdict with the terms to ask for in the contract. Prefer a spreadsheet? The workbook does the same sum. No email needed.'
                : 'A sheet for your 20 cases, the same sum with running costs, and a page for the decision. A finished example is inside. No email needed.'}
            </p>
          </div>
          <div className="rs-way-end">
            <strong>Free</strong>
            {test && (
              <a href="/resources/twenty-cases" className="rs-text-link" onClick={() => seen('free')}>
                Open the 20-case test
              </a>
            )}
            <span onClick={() => seen('free')}>
              <WorkbookLink book="decision" from="offer" className="rs-text-link">
                Download the workbook
              </WorkbookLink>
            </span>
            <button type="button" className="rs-text-link rs-needs-js" onClick={copy} disabled={!letter}>
              Copy my letter and the answer
            </button>
            <span role="status" className="rs-status">
              {copied}
            </span>
          </div>
        </li>
        <li data-suggested={r?.suggests === 'session' || undefined}>
          <p className="rs-way-n">I check it</p>
          <div>
            {r?.suggests === 'session' && pick}
            <h3>Strategy session, {minutesOf('strategy')} minutes</h3>
            <p>
              I read what you have, say whether {n} in 20 is believable, and rule options out, including what your current software may already sell. You get my answer in
              writing. Run the test within 60 days and I reply once more.
            </p>
          </div>
          <div className="rs-way-end">
            <strong>{priceOf('strategy').split(' ')[0]}</strong>
            <span>{priceOf('strategy').split(' ').slice(1).join(' ')}</span>
            <a
              href="#request"
              className="rs-button"
              onClick={() => {
                seen('session')
                onChoose('session')
              }}
            >
              Ask for a session
            </a>
          </div>
        </li>
        {sprintOpen && (
          <li data-suggested={r?.suggests === 'sprint' || undefined}>
            <p className="rs-way-n">We count it together</p>
            <div>
              {r?.suggests === 'sprint' && pick}
              <h3>
                {SPRINT.name}, {SPRINT.workingDays} working days
              </h3>
              <p>
                I run {SPRINT.cases} of your own finished cases, a colleague of yours marks the results, and you get a verdict with every failure explained. If you took a session
                on this decision first, its €{SPRINT.creditEur} comes off.
              </p>
            </div>
            <div className="rs-way-end">
              <strong>{sprintPrice()}</strong>
              <span>{SPRINT.priceNote}, for companies</span>
              <a
                href="#request"
                className="rs-button"
                onClick={() => {
                  seen('sprint')
                  onChoose('sprint')
                }}
              >
                Ask for a sprint
              </a>
            </div>
          </li>
        )}
      </ol>
    </section>
  )
}

const MARK: Record<Outcome, string> = { usable: '✓', price: '€', date: 'D', part: 'P' }

/** What a sprint finds out: twenty results you can look at, and the one cause that changes the answer. */
export function SprintVerdict({ example }: { example: DecisionLetter }) {
  const { host } = useHost()
  const [fixed, setFixed] = useState(false)
  const list = fixed ? SPRINT_SAMPLE.map(afterFix) : SPRINT_SAMPLE
  const [first, second] = [usableIn(SPRINT_SAMPLE), usableIn(SPRINT_SAMPLE.map(afterFix))]
  const got = fixed ? second : first
  const mark = passMark(example)
  const oldPrice = SPRINT_SAMPLE.filter((o) => o === 'price').length
  const causes = (Object.keys(CAUSES) as (keyof typeof CAUSES)[]).map((c) => [c, list.filter((o) => o === c).length] as const).filter(([, n]) => n > 0)
  return (
    <section className="rs-sprint" aria-labelledby="verdict-title">
      <div className="rs-packs-head">
        <h2 id="verdict-title">See what a sprint finds that a guess cannot</h2>
        <p>An invented sprint on the quoting example above, where the pass mark is {mark} in 20.</p>
      </div>
      <div className="rs-paper rs-sprint-sheet">
        <div>
          <div className="rs-segments rs-needs-js" role="group" aria-label="Which run to show">
            <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>
              First run
            </button>
            <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>
              After one fix
            </button>
          </div>
          <ol className="rs-cases" aria-label="The 20 cases">
            {list.map((o, i) => (
              <li key={i} data-outcome={o} data-changed={(fixed && SPRINT_SAMPLE[i] !== o) || undefined}>
                <span aria-hidden="true">{MARK[o]}</span>
                <span className="rs-sr">
                  Case {i + 1}: {o === 'usable' ? 'usable' : CAUSES[o]}
                </span>
              </li>
            ))}
          </ol>
          <p className="rs-legend">
            <span>
              <b data-outcome="usable">{MARK.usable}</b> usable, {got}
            </span>
            {causes.map(([c, n]) => (
              <span key={c}>
                <b>{MARK[c]}</b> {CAUSES[c]}, {n}
              </span>
            ))}
          </p>
        </div>
        <div role="status">
          <p className="rs-score">
            {got} <span>in 20</span>
          </p>
          {fixed ? (
            <>
              <h3>Yes, with the price list fixed first</h3>
              <p>
                Above {mark}. It pays back in {monthsLabel(monthsAt(example, second))}, inside the {HORIZON_MONTHS} you allowed. A person still checks every quote, and you try it on
                new requests before you rely on it.
              </p>
            </>
          ) : (
            <>
              <h3>No, on this run</h3>
              <p>
                Below {mark}. But {oldPrice} of the {20 - first} failures have one cause: the assistant read last year’s price list. That takes an afternoon to replace, so we replace it
                and run those {oldPrice} again.
              </p>
            </>
          )}
          <p className="rs-note">The guess was 12. Twenty cases can rule a tool out. They cannot prove the payback.</p>
        </div>
      </div>
      <ol className="rs-days">
        {SPRINT_DAYS.map((d) => (
          <li key={d.days}>
            <p>{d.days}</p>
            <div>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="rs-note">
        <Icon name="check" /> The clock starts when your cases arrive. The test, the scores and the verdict are yours to keep.
        {host === 'frankx' && (
          <>
            {' '}
            <a href="/advisory/sprint-example" className="rs-text-link">
              Read a finished sprint, all 20 cases
            </a>
          </>
        )}
      </p>
    </section>
  )
}

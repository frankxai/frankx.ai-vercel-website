'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { decide, decisionMemo, decisionSummary, euro, QUESTIONS, SAMPLE_ANSWERS, type Answers, type QuestionId } from '../../lib/resource-studio/where-to-run.ts'
import { Header, Icon, Invitation, TakeAway, useHost } from './parts.tsx'
import { Threads, type Thread } from './Threads.tsx'

const AMOUNTS: ReadonlyArray<{ id: 'apiBill' | 'dedicatedQuote' | 'operatingHours' | 'hourlyRate'; label: string; unit: string }> = [
  { id: 'apiBill', label: 'API bill a month', unit: '€' },
  { id: 'dedicatedQuote', label: 'Machine for an open model, a month', unit: '€' },
  { id: 'operatingHours', label: 'Hours to run it, a month', unit: 'h' },
  { id: 'hourlyRate', label: 'Cost of one of those hours', unit: '€' },
]

export function WhereToRun() {
  const { track } = useHost()
  const [answers, setAnswers] = useState<Answers>(SAMPLE_ANSWERS)
  const [active, setActive] = useState<string | null>(null)
  const [run, setRun] = useState(0)
  const reported = useRef(false)
  const p = useMemo(() => decide(answers), [answers])
  const threads = useMemo<Thread[]>(
    () => p.options.flatMap((o) => o.blockedBy.map((b) => ({ from: `q-${b.question}`, to: `o-${o.id}`, tone: 'warn' as const }))),
    [p],
  )

  useEffect(() => track('resource_viewed', { resource: 'where-to-run' }), [track])

  const change = (patch: Partial<Answers>, redraw: boolean) => {
    setAnswers((a) => ({ ...a, ...patch }))
    if (redraw) setRun((n) => n + 1)
    if (!reported.current) {
      reported.current = true
      track('resource_used', { resource: 'where-to-run', with: 'own' })
    }
  }

  const widest = p.cost ? Math.max(p.cost.api, p.cost.dedicated) : 1
  return (
    <>
      <Header title="Decide where an AI workload may run">
        Answer four questions and see which options your own limits rule out, and why. Then compare the monthly cost with your own prices.
      </Header>

      <section aria-label="Decide">
        <div className="rs-link-pair rs-decide">
          <form onSubmit={(e) => e.preventDefault()} aria-label="Your limits" data-thread-column="">
            {QUESTIONS.map((q) => (
              <fieldset key={q.id} onPointerEnter={() => setActive(`q-${q.id}`)} onPointerLeave={() => setActive(null)}>
                <legend>
                  <span data-thread-from={`q-${q.id}`}>{q.label}</span>
                </legend>
                <p className="rs-note" id={`help-${q.id}`}>
                  {q.help}
                </p>
                <div className="rs-choices">
                  {q.choices.map((c) => (
                    <label key={c.value}>
                      <input
                        type="radio"
                        name={q.id}
                        value={c.value}
                        aria-describedby={`help-${q.id}`}
                        checked={answers[q.id as QuestionId] === c.value}
                        onChange={() => change({ [q.id]: c.value } as Partial<Answers>, true)}
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </form>

          <div className="rs-outcome">
            <div className="rs-decision" role="status">
              <p className="rs-label">{p.choice ? 'Run it here' : 'No option yet'}</p>
              <p className="rs-choice" data-tone={p.choice ? 'good' : 'warn'}>
                {p.headline}
              </p>
              <p>{p.reason}</p>
              <p className="rs-next">
                <strong>Next</strong> {p.next}
              </p>
            </div>
            <ul className="rs-options" aria-label="All four options">
              {p.options.map((o) => (
                <li
                  key={o.id}
                  data-state={o.id === p.choice ? 'chosen' : o.allowed ? 'allowed' : 'blocked'}
                  data-thread-to={`o-${o.id}`}
                  onPointerEnter={() => setActive(`o-${o.id}`)}
                  onPointerLeave={() => setActive(null)}
                >
                  <Icon name={o.allowed ? 'check' : 'cross'} />
                  <div>
                    <p>
                      <strong>{o.name}</strong>
                      <span>{o.id === p.choice ? 'Recommended' : o.allowed ? 'Also allowed' : 'Ruled out'}</span>
                    </p>
                    {o.allowed ? <p className="rs-note">{o.what}</p> : o.blockedBy.map((b) => <p key={b.because} className="rs-note">{b.because}</p>)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <Threads threads={threads} active={active} runKey={run} />
        </div>
      </section>

      <section className="rs-split" aria-labelledby="cost-title">
        <div>
          <h2 id="cost-title">Compare the monthly cost</h2>
          <p>Example amounts are filled in. Replace them with your own invoice and quote. No prices are built in.</p>
        </div>
        <div>
          <div className="rs-amounts">
            {AMOUNTS.map((a) => (
              <label key={a.id}>
                <span>{a.label}</span>
                <span className="rs-amount">
                  <span aria-hidden="true">{a.unit}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    name={a.id}
                    autoComplete="off"
                    value={answers[a.id] ?? ''}
                    onChange={(e) => {
                      const n = e.target.valueAsNumber
                      change({ [a.id]: Number.isFinite(n) ? n : null } as Partial<Answers>, false)
                    }}
                  />
                </span>
              </label>
            ))}
          </div>
          {p.cost && (
            <dl className="rs-bars">
              <div>
                <dt>API</dt>
                <dd>
                  <span className="rs-barline" style={{ width: `${(p.cost.api / widest) * 100}%` }} />
                  {euro(p.cost.api)}
                </dd>
              </div>
              <div>
                <dt>Running it yourself</dt>
                <dd>
                  <span className="rs-barline" data-own style={{ width: `${(p.cost.dedicated / widest) * 100}%` }} />
                  {euro(p.cost.dedicated)}
                </dd>
              </div>
            </dl>
          )}
          <p role="status">{p.costNote}</p>
          <TakeAway
            text={() => decisionMemo(answers)}
            filename="where-it-runs.md"
            label="the memo"
            onExport={() => track('resource_kept', { resource: 'where-to-run', outcome: p.choice ? 'clear' : 'needs-work' })}
          />
          <p className="rs-note">The memo includes your answers, what was ruled out, and five questions to ask a provider before you sign.</p>
        </div>
      </section>

      <section className="rs-split" aria-labelledby="where-limits">
        <h2 id="where-limits">What it cannot tell you</h2>
        <ul className="rs-plain">
          <li>What the law requires of you. Take the data and location answers from your contracts or your lawyer.</li>
          <li>Whether an open model is good enough. Only your own test set can say that.</li>
          <li>What moving will cost. Only the monthly cost is compared.</li>
        </ul>
      </section>

      <Invitation title="Get this decision checked before you commit" from="where-to-run" context={() => decisionSummary(answers)}>
        Send me this result. In 45 minutes we test the answer that decides it, and you get a written recommendation you can forward to whoever signs.
      </Invitation>
    </>
  )
}

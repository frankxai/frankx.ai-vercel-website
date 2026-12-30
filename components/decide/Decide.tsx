'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { NumberField } from '@/components/resource-studio/NumberField'
import { trackEvent } from '@/lib/analytics'
import { EXPECTED, HARM, MONTHS, STEPS, WORK, type WorkId } from '@/lib/decide/config'
import { askFromHash, brief, CASES, euro, fromHash, insight, mostAt, needAt, toHash, toMarkdown, toPrompt, toSummary, workOf, type Answers } from '@/lib/decide/decision'
import { OFFERS, others, suggest, type Offer, type OfferId, type Open } from '@/lib/decide/offers'
import { MINUTES, times, type Day } from '@/lib/decide/times'
import { REPLY_WORKING_DAYS } from '@/lib/sessions/offers'
import { composeSessionRequest } from '@/lib/sessions/request'
import { CanalLights, lit } from './CanalLights'

const KEY = 'fx-decide'
const DONE = STEPS.length
const start = (id: WorkId): Answers => ({ work: id, ...workOf(id).start, running: 0, harm: 'customer', check: null })
const SCENE = '/images/flagship-preview/brass-wireframe-studio.png'
const ROOFTOP = '/images/flagship-preview/rooftop-telescope.png'
const READING = '/images/books/reading-room-nilo-brio-v1.webp'
const BRIDGE = '/images/flagship-preview/book-bridge.png'

/** A log scale, so 20 and 20,000 are both easy to reach. */
const SCALE = 1000
const toSlider = (v: number, min: number, max: number) => Math.round((SCALE * Math.log(Math.min(Math.max(v, min), max) / min)) / Math.log(max / min))
const fromSlider = (s: number, min: number, max: number) => {
  const v = min * (max / min) ** (s / SCALE)
  const step = 10 ** Math.max(Math.floor(Math.log10(v)) - 1, 0)
  return Math.max(Math.round(v / step) * step, min)
}

function Slider({ value, onValue, min, max, label, text }: { value: number; onValue: (v: number) => void; min: number; max: number; label: string; text: (v: number) => string }) {
  const s = toSlider(value, min, max)
  return <input className="dc-slider" type="range" min={0} max={SCALE} value={s} style={{ '--at': `${s / 10}%` } as React.CSSProperties} aria-label={label} aria-valuetext={text(value)} onChange={(e) => onValue(fromSlider(Number(e.target.value), min, max))} />
}

type Prepared = { offer: OfferId; at: string[] }

export function Decide({ open, children }: { open: Open; /** What stands under the opening. */ children?: ReactNode }) {
  /** -1 is the opening, 0 to 4 the questions, 5 the brief. */
  const [step, setStep] = useState(-1)
  const [a, setA] = useState<Answers>(() => start('quotes'))
  const [saved, setSaved] = useState<Answers | null>(null)
  const [prepared, setPrepared] = useState<Prepared | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const set = (change: Partial<Answers>) => setA((old) => ({ ...old, ...change }))

  const go = useCallback((next: number, push = true) => {
    moved.current = true
    setStep(next)
    if (push) window.history.pushState({ decide: next }, '')
    trackEvent('decide_step', { step: next === DONE ? 'brief' : (STEPS[next]?.id ?? 'opening') })
  }, [])

  useEffect(() => {
    const linked = fromHash(window.location.hash)
    if (linked) {
      setA(linked)
      setStep(DONE)
      const ask = askFromHash(window.location.hash)
      if (ask && ask.offer !== 'test' && open[ask.offer as keyof Open]) setPrepared({ offer: ask.offer as OfferId, at: ask.at })
      trackEvent('decide_step', { step: 'brief_from_link' })
    } else {
      try {
        setSaved(fromHash(localStorage.getItem(KEY) ?? ''))
      } catch {
        /* Storage can be blocked. */
      }
    }
    const back = (e: PopStateEvent) => {
      moved.current = true
      setStep(typeof e.state?.decide === 'number' ? e.state.decide : -1)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [open])

  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
    if (step === DONE) {
      try {
        localStorage.setItem(KEY, toHash(a))
      } catch {
        /* The brief still works without storage. */
      }
    }
    // Only a change of step moves the reader. Editing a number on the brief must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const pick = (id: WorkId) => {
    setA(start(id))
    go(1)
  }

  if (step === DONE) return <Result key={prepared ? 'prepared' : 'own'} prepared={prepared} a={a} set={set} open={open} heading={heading} again={() => go(-1)} change={() => go(1)} />

  const q = STEPS[Math.max(step, 0)]
  const scene = step <= 0 ? 'wide' : { work: 'brio', volume: 'nilo', time: 'nilo', cost: 'frank', harm: 'riff' }[q.id]
  const ready = q.id === 'volume' ? a.tasks > 0 : q.id === 'time' ? a.minutes > 0 && a.hourly > 0 : q.id === 'cost' ? a.price === null || a.price + a.running > 0 : true
  return (
    <div className="dc" data-step={step}>
      <div className="dc-scene" data-scene={scene} aria-hidden="true">
        <Image src={SCENE} alt="" fill priority sizes="(max-width: 860px) 130vw, 90vw" />
      </div>
      {step < 1 ? (
        <section className="dc-panel dc-opening">
          <h1 ref={heading} tabIndex={-1}>
            Know what an AI is worth before you buy it
          </h1>
          <p className="dc-lead">Answer five questions. You get a straight answer, the most you should pay and what to ask the supplier. It is free and needs no email.</p>
          <fieldset className="dc-first">
            <legend>{STEPS[0].question}</legend>
            <div className="dc-choices">
              {WORK.map((w) => (
                <button key={w.id} type="button" onClick={() => pick(w.id)}>
                  {w.label}
                  <Arrow />
                </button>
              ))}
            </div>
          </fieldset>
          {saved && (
            <button
              type="button"
              className="dc-link"
              onClick={() => {
                setA(saved)
                go(DONE)
              }}
            >
              Open your last brief: {workOf(saved.work).label.toLowerCase()}
            </button>
          )}
        </section>
      ) : (
        <form
          key={q.id}
          className="dc-panel dc-question"
          onSubmit={(e) => {
            e.preventDefault()
            if (ready) go(step + 1)
          }}
        >
          <ol className="dc-progress" aria-label={`Question ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((s, i) => (
              <li key={s.id} data-state={i < step ? 'done' : i === step ? 'now' : 'next'} />
            ))}
          </ol>
          <p className="dc-speaker">
            {q.why}
          </p>
          <h1 ref={heading} tabIndex={-1}>
            {q.id === 'volume' ? `How many ${workOf(a.work).noun} do you handle in a month?` : q.question}
          </h1>

          {q.id === 'volume' && (
            <>
              <label className="dc-big">
                <NumberField value={a.tasks} onValue={(v) => set({ tasks: v ?? 0 })} whole max={1_000_000} room={1} label={`${workOf(a.work).noun} a month`} />
                <span>a month</span>
              </label>
              <Slider value={a.tasks} onValue={(tasks) => set({ tasks })} min={5} max={20000} label={`${workOf(a.work).noun} a month`} text={(v) => `${v.toLocaleString('en-GB')} a month`} />
              <Note>{a.tasks > 0 && insight.volume(a)}</Note>
            </>
          )}

          {q.id === 'time' && (
            <>
              <div className="dc-pair">
                <label className="dc-big">
                  <NumberField value={a.minutes} onValue={(v) => set({ minutes: v ?? 0, check: null })} max={10000} room={1} label="Minutes for one" />
                  <span>minutes</span>
                </label>
                <label className="dc-big">
                  <b aria-hidden="true">€</b>
                  <NumberField value={a.hourly} onValue={(v) => set({ hourly: v ?? 0 })} max={10000} room={1} label="What one hour of that work costs you, in euros" />
                  <span>an hour</span>
                </label>
              </div>
              <Slider value={a.minutes} onValue={(minutes) => set({ minutes, check: null })} min={1} max={480} label="Minutes for one" text={(v) => `${v} minutes`} />
              <Note>{a.minutes > 0 && a.hourly > 0 && insight.time(a)}</Note>
              <p className="dc-help">For the hour, take salary plus about a third. A rough number is fine.</p>
            </>
          )}

          {q.id === 'cost' && (
            <>
              <div className="dc-tabs" role="group" aria-label="Do you have a price?">
                <button type="button" aria-pressed={a.price !== null} onClick={() => set({ price: a.price ?? workOf(a.work).start.price })}>
                  I have a price
                </button>
                <button type="button" aria-pressed={a.price === null} onClick={() => set({ price: null, running: 0 })}>
                  Not yet
                </button>
              </div>
              {a.price !== null && (
                <>
                  <div className="dc-pair">
                    <label className="dc-big">
                      <b aria-hidden="true">€</b>
                      <NumberField value={a.price} onValue={(v) => set({ price: v ?? 0 })} whole max={100_000_000} room={1} label="Price paid once, in euros" />
                      <span>once</span>
                    </label>
                    <label className="dc-big">
                      <b aria-hidden="true">€</b>
                      <NumberField value={a.running} onValue={(v) => set({ running: v ?? 0 })} whole max={10_000_000} room={1} label="Price paid every month, in euros" />
                      <span>a month</span>
                    </label>
                  </div>
                  <Slider value={Math.max(a.price, 500)} onValue={(price) => set({ price })} min={500} max={250000} label="Price paid once" text={euro} />
                </>
              )}
              <Note>{ready && insight.cost(a)}</Note>
            </>
          )}

          {q.id === 'harm' ? (
            <div className="dc-choices dc-stack">
              {HARM.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    set({ harm: h.id, check: null })
                    go(DONE)
                  }}
                >
                  {h.label}
                  <Arrow />
                </button>
              ))}
            </div>
          ) : (
            <div className="dc-next">
              <button type="submit" className="dc-button" disabled={!ready}>
                Next
              </button>
            </div>
          )}
          <button type="button" className="dc-link dc-back" onClick={() => window.history.back()}>
            Back
          </button>
        </form>
      )}
      {step < 1 && children}
    </div>
  )
}

const Arrow = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Note = ({ children }: { children: ReactNode }) => (
  <p className="dc-note" role="status">
    {children || '\u00a0'}
  </p>
)

function Result({ a, set, open, prepared, heading, again, change }: { prepared: Prepared | null; a: Answers; set: (c: Partial<Answers>) => void; open: Open; heading: React.RefObject<HTMLHeadingElement | null>; again: () => void; change: () => void }) {
  const [expected, setExpected] = useState(EXPECTED)
  const quoted = a.price !== null
  /** The price the reader tries out. It never changes the brief itself. */
  /** A subscription moves by its monthly fee, a build by its price. */
  const rented = a.running * MONTHS > (a.price ?? 0)
  const own = rented ? a.running : (a.price ?? 0)
  const [trial, setTrial] = useState(own)
  useEffect(() => setTrial(own), [own])
  const b = useMemo(() => brief(a, expected), [a, expected])
  const s = useMemo(() => suggest(a, b, open), [a, b, open])
  const [picked, setPicked] = useState<OfferId | null>(prepared?.offer ?? null)
  useEffect(() => trackEvent('decide_result', { kind: b.kind, suggested: s.offer }), [b.kind, s.offer])
  const need = quoted ? needAt(rented ? { ...a, running: trial } : a, rented ? a.price! : trial) : null
  const same = trial === own
  const min = rented ? 10 : 100
  const max = Math.max(own * 2, min * 20)

  return (
    <div className="dc dc-done">
      <div className="dc-answer">
        <div className="dc-bridge" aria-hidden="true">
          <Image src={BRIDGE} alt="" fill sizes="(max-width: 860px) 100vw, 60vw" />
        </div>
        <div className="dc-answer-text">
          <h1 ref={heading} tabIndex={-1}>
            {b.headline}
          </h1>
          <p className="dc-lead">{b.why}</p>
          <p className="dc-meta">
            <button type="button" className="dc-link" onClick={change}>
              Change my numbers
            </button>
            <button type="button" className="dc-link" onClick={again}>
              Start again
            </button>
          </p>
        </div>
      </div>

      {b.kind !== 'small' && (
        <section className="dc-lights" aria-labelledby="lights-title">
          <div className="dc-lights-text">
            {quoted ? (
              <>
                <h2 id="lights-title">{need === null ? `Not even ${CASES} of ${CASES} would be enough` : `${need} of ${CASES} have to be right`}</h2>
                <p>Every window is one result. The lit ones are what the AI has to get right to earn its price back in two years. Move the price to see what a discount changes.</p>
                {b.clear !== null && need !== null && same && b.clear > need && <p>Aim higher in the test. With only {CASES} cases, {need} can be luck. From {b.clear} you can be fairly sure.</p>}
                <p className="dc-readout">
                  <strong>{euro(trial)}</strong> <span>{rented ? `a month${a.price ? `, plus ${euro(a.price)} once` : ''}` : `once${a.running > 0 ? `, plus ${euro(a.running)} a month` : ''}`}</span>
                </p>
                <Slider value={Math.max(trial, min)} onValue={setTrial} min={min} max={max} label={rented ? 'Try another monthly price' : 'Try another price'} text={euro} />
                <button type="button" className="dc-link" onClick={() => setTrial(own)} disabled={same}>
                  Back to my price, {euro(own)}
                </button>
              </>
            ) : (
              <>
                <h2 id="lights-title">{b.most > 0 ? `Pay up to ${euro(b.most)}` : 'Nothing left to pay with'}</h2>
                <p>Every window is one result. Choose how many you expect to be right. The better the AI, the more it may cost.</p>
              </>
            )}
            <p className="dc-readout dc-most">
              {quoted && (
                <>
                  The most you should pay{a.running > 0 ? `, on top of ${euro(a.running)} a month,` : ''} is <strong>{euro(mostAt(a, expected))}</strong>{a.running > 0 ? ' once' : ''} if
                </>
              )}
              <span className="dc-stepper">
                <button type="button" aria-label="One fewer" onClick={() => setExpected((n) => Math.max(n - 1, 1))}>
                  −
                </button>
                <b aria-live="polite">{expected}</b>
                <button type="button" aria-label="One more" onClick={() => setExpected((n) => Math.min(n + 1, CASES))}>
                  +
                </button>
              </span>
              of {CASES} are right{quoted ? '.' : ''}
            </p>
            <p className="dc-assume">
              I assumed{' '}
              <span className="dc-inline">
                <NumberField value={b.check} onValue={(v) => set({ check: v === null ? null : Math.min(v, a.minutes) })} max={10000} room={1} label="Minutes to check one result" />
              </span>{' '}
              minutes to check each result, for the full two years. It changes the answer a lot, so measure it.
            </p>
          </div>
          <CanalLights panes={lit(quoted ? (need ?? 20) : expected)} label={quoted ? (need === null ? `All ${CASES} windows lit, and still not enough` : `${need} of ${CASES} windows lit`) : `${expected} of ${CASES} windows lit`} className={quoted && need === null ? 'cl-over' : ''} />
        </section>
      )}

      <section className="dc-plan">
        <div>
          <h2>Do this first</h2>
          <ol>
            {b.steps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </div>
        {b.kind !== 'small' && (
          <div>
            <h2>Ask the supplier</h2>
            <ul>
              {b.ask.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="dc-stop">
          <strong>When to stop.</strong> {b.stop}
        </p>
      </section>

      <Keep a={a} expected={expected} />

      <Next suggested={OFFERS[s.offer]} because={s.because} more={others(s.offer, open, b.kind)} picked={picked} pick={setPicked} at={prepared?.at} a={a} expected={expected} />
    </div>
  )
}

function Keep({ a, expected }: { a: Answers; expected: number }) {
  const [said, setSaid] = useState('')
  const b = brief(a, expected)
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setSaid(done)
    } catch {
      setSaid('Your browser blocked copying. Use the download.')
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(a, b)], { type: 'text/markdown;charset=utf-8' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'ai-decision-brief.md' })
    link.click()
    URL.revokeObjectURL(url)
    setSaid('Saved to your downloads.')
  }
  return (
    <section className="dc-keep" aria-label="Keep this brief">
      <h2>Take it with you</h2>
      <div>
        <button type="button" onClick={download}>
          <b>Download the brief</b> One page, ready to forward
        </button>
        <button type="button" onClick={() => copy(toPrompt(a, b), 'Copied. Paste it into ChatGPT, Claude or the assistant you use.')}>
          <b>Continue with your own AI</b> Copies the brief and what to do next
        </button>
        <button type="button" onClick={() => copy(`${window.location.origin}/decide${toHash(a)}`, 'Link copied. Your numbers are only in the link, never on my server.')}>
          <b>Share a link</b> A colleague opens the same brief
        </button>
      </div>
      <p role="status" className="dc-said">
        {said}
      </p>
    </section>
  )
}

function Next({ suggested, because, more, picked, pick, at, a, expected }: { at?: string[]; suggested: Offer; because: string; more: Offer[]; picked: OfferId | null; pick: (id: OfferId | null) => void; a: Answers; expected: number }) {
  const b = brief(a, expected)
  const act = (o: Offer, className: string) =>
    o.id === 'test' ? (
      <Link href={`/resources/twenty-cases${b.kind === 'small' ? '' : toHash(a)}`} className={className} onClick={() => trackEvent('decide_next', { offer: 'test' })}>
        {o.action}
      </Link>
    ) : (
      <button
        type="button"
        className={className}
        aria-expanded={picked === o.id}
        onClick={() => {
          trackEvent('decide_next', { offer: o.id })
          pick(o.id)
        }}
      >
        {o.action}
      </button>
    )
  return (
    <section className="dc-offer" aria-labelledby="offer-title">
      <div className="dc-close" aria-hidden="true">
        <Image src={suggested.id === 'test' || suggested.id === 'none' ? READING : ROOFTOP} alt="" fill sizes="(max-width: 860px) 100vw, 54vw" />
      </div>
      <div className="dc-suggest">
        <p className="dc-because">{because}</p>
        <h2 id="offer-title">{suggested.name}</h2>
        <p className="dc-lead">{suggested.line}</p>
        {suggested.id !== 'none' && (
          <>
            <ul>
              {suggested.gets.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <div className="dc-act">
              {act(suggested, 'dc-button')}
              <p>
                <strong>{suggested.price}</strong> {suggested.note}
              </p>
            </div>
          </>
        )}
      </div>
      {more.length > 0 && !picked && (
        <details className="dc-more">
          <summary>Other ways to go on</summary>
          <ul>
            {more.map((o) => (
              <li key={o.id}>
                <div>
                  <h3>{o.name}</h3>
                  <p>{o.line}</p>
                </div>
                <p>
                  <strong>{o.price}</strong> {o.note}
                </p>
                {act(o, 'dc-link')}
              </li>
            ))}
          </ul>
        </details>
      )}
      {picked && picked !== 'test' && <Ask key={picked} offer={OFFERS[picked]} at={at} a={a} expected={expected} close={() => pick(null)} />}
    </section>
  )
}

const NONE: string[] = []

/** One request, with the brief attached. It asks for times only when we would talk. */
function Ask({ offer, at = NONE, a, expected, close }: { offer: Offer; at?: string[]; a: Answers; expected: number; close: () => void }) {
  const talk = offer.id === 'session'
  const [days, setDays] = useState<Day[]>([])
  const [zone, setZone] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [state, setState] = useState<'open' | 'sending' | 'sent'>('open')
  const [confirmed, setConfirmed] = useState(true)
  const [error, setError] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const problem = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const free = times()
    setDays(free)
    setChosen(at.filter((t) => free.some((d) => d.starts.includes(t))))
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Amsterdam')
    title.current?.focus()
  }, [at])
  useEffect(() => {
    if (state === 'sent') title.current?.focus()
    else if (error) problem.current?.focus()
  }, [state, error])

  const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const day = (d: Day) => new Date(d.starts[0]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const toggle = (iso: string) => setChosen((c) => (c.includes(iso) ? c.filter((x) => x !== iso) : c.length < 3 ? [...c, iso] : c))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    if (talk && chosen.length === 0) return setError('Choose at least one time. Nothing is booked until I confirm it.')
    if (data.get('consent') !== 'on') return setError('Tick the box so I may use this to answer you.')
    setError('')
    setState('sending')
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: 'strategy',
          name: get('name'),
          email: get('email'),
          message: composeSessionRequest({
            question: get('question') || 'See the brief below.',
            wants: `${offer.name}, ${offer.price} ${offer.note}`,
            times: talk ? [...chosen].sort().map((t) => `${new Date(t).toLocaleString('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} Amsterdam`).join('\n') : undefined,
            zone,
            context: toSummary(a, brief(a, expected)),
          }),
          source: '/decide',
          consent: true,
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.ok) throw new Error(response.status === 429 ? 'Too many messages from this connection. Wait a minute and send it again.' : (result.error ?? 'Your message did not go through.'))
      setConfirmed(Boolean(result.ackSent))
      setState('sent')
      trackEvent('decide_requested', { offer: offer.id })
    } catch (e) {
      setState('open')
      setError(`${e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Your message did not go through. Check your connection.'} Your text is still here.`)
    }
  }

  if (state === 'sent')
    return (
      <div className="dc-ask dc-sent">
        <h2 ref={title} tabIndex={-1}>
          I have it. You hear from me within {REPLY_WORKING_DAYS} working days.
        </h2>
        <p>
          {talk ? 'No time is booked yet and nothing has been charged. I confirm one of your times by email, with the invoice.' : offer.id === 'sprint' ? 'Nothing has been charged. I write back with the scope.' : 'Nothing has been charged. I reply with the invoice and ask for the quote.'}{' '}
          {confirmed ? 'A confirmation is in your inbox.' : 'The confirmation email could not be sent, but your message arrived.'}
        </p>
      </div>
    )
  return (
    <form className="dc-ask" onSubmit={submit} noValidate={false}>
      <h2 ref={title} tabIndex={-1}>
        {talk ? `Which times suit you for ${MINUTES} minutes?` : offer.id === 'sprint' ? 'Where can I reach you?' : 'Where should my answer go?'}
      </h2>
      <p className="dc-because">{offer.name}</p>
      {!talk && <p className="dc-help">{offer.id === 'sprint' ? 'I read your brief and write back with the scope. You decide after that.' : 'Do not send the quote yet. I ask for it when I confirm.'}</p>}
      {talk && (
        <>
          <p className="dc-help">Choose up to three. Times are shown in {zone.replace(/_/g, ' ')}. Nothing is booked until I confirm one by email.{chosen.length === 3 && ' You have three. Take one away to choose another.'}</p>
          <div className="dc-days">
            {days.map((d) => (
              <fieldset key={d.date}>
                <legend>{day(d)}</legend>
                {d.starts.map((t) => (
                  <label key={t}>
                    <input type="checkbox" checked={chosen.includes(t)} disabled={chosen.length === 3 && !chosen.includes(t)} onChange={() => toggle(t)} />
                    <span>{clock(t)}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </>
      )}
      <div className="dc-fields">
        <label>
          <span>Your name</span>
          <input name="name" required maxLength={200} autoComplete="name" />
        </label>
        <label>
          <span>Your email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
        </label>
        <label className="dc-wide">
          <span>Anything I should know first? You can leave this empty.</span>
          <textarea name="question" rows={3} maxLength={1800} />
        </label>
      </div>
      <label className="dc-consent">
        <input type="checkbox" name="consent" />
        <span>
          Frank may use this to answer me, as the <Link href="/privacy">privacy policy</Link> says. Your brief goes with it.
        </span>
      </label>
      {error && (
        <p ref={problem} tabIndex={-1} className="dc-error" role="alert">
          {error}
        </p>
      )}
      <div className="dc-act">
        <button type="submit" className="dc-button" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending' : 'Send it to me'}
        </button>
        <p>
          <strong>{offer.price}</strong> {offer.note}.{offer.id === 'sprint' ? '' : ` You pay by invoice, after ${talk ? 'we agree a time' : 'I confirm'}.`}
        </p>
        <button type="button" className="dc-link" onClick={close}>
          Not now
        </button>
      </div>
    </form>
  )
}

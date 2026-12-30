'use client'

import './guided-decision.css'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'

import { answerText, fromHash, reader, startAnswers, toHash, toMarkdown, type Answers, type Config, type Offer } from '../../lib/guided-decision/engine'

/**
 * One question at a time, a free answer, then one offer. No price appears before the answer.
 * Import it in a client component together with your config: `<GuidedDecision config={config} />`.
 */
export function GuidedDecision({ config, onEvent }: { config: Config; /** Counts steps. Never pass answers on. */ onEvent?: (name: string, detail: string) => void }) {
  const last = config.questions.length
  const [step, setStep] = useState(0)
  const [a, setA] = useState<Answers>(() => startAnswers(config))
  const [ask, setAsk] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  const go = useCallback(
    (next: number) => {
      moved.current = true
      setStep(next)
      window.history.pushState({ gd: next }, '')
      onEvent?.('step', next === last ? 'answer' : config.questions[next].id)
    },
    [config, last, onEvent],
  )
  useEffect(() => {
    const linked = fromHash(config, window.location.hash)
    if (linked) {
      setA(linked.answers)
      setAsk(linked.ask)
      setStep(last)
    }
    const back = (e: PopStateEvent) => {
      moved.current = true
      setStep(typeof e.state?.gd === 'number' ? e.state.gd : 0)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [config, last])
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [step])

  if (step >= last) return <Answer config={config} a={a} ask={ask} setAsk={setAsk} heading={heading} again={() => go(0)} onEvent={onEvent} />

  const q = config.questions[step]
  const picture = q.picture ?? config.picture
  const value = a[q.id]
  return (
    <div className="gd">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {picture && <img className="gd-picture" src={picture} width={1536} height={1024} alt="" />}
      <form
        key={q.id}
        className="gd-panel"
        onSubmit={(e) => {
          e.preventDefault()
          if (value !== undefined && value !== '') go(step + 1)
        }}
      >
        {step === 0 && <p className="gd-lead">{config.promise}</p>}
        {step > 0 && (
          <ol className="gd-progress" aria-label={`Question ${step + 1} of ${last}`}>
            {config.questions.map((x, i) => (
              <li key={x.id} data-done={i <= step || undefined} />
            ))}
          </ol>
        )}
        {step === 0 ? (
          <>
            <h1 ref={heading} tabIndex={-1}>
              {config.title}
            </h1>
            <h2>{q.ask}</h2>
          </>
        ) : (
          <h1 ref={heading} tabIndex={-1}>
            {q.ask}
          </h1>
        )}
        {q.kind === 'choice' ? (
          <div className="gd-choices">
            {q.options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setA((old) => ({ ...old, [q.id]: o.id }))
                  go(step + 1)
                }}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : (
          <>
            <label className="gd-number">
              <input type="number" inputMode="decimal" min={q.min} max={q.max} step="any" value={value} aria-label={q.ask} onChange={(e) => setA((old) => ({ ...old, [q.id]: e.target.value === '' ? '' : Number(e.target.value) }))} />
              <span>{q.unit}</span>
            </label>
            <input className="gd-slider" type="range" min={q.min} max={q.max} value={Number(value) || q.min} aria-label={q.ask} aria-valuetext={`${value} ${q.unit}`} onChange={(e) => setA((old) => ({ ...old, [q.id]: Number(e.target.value) }))} />
            <p className="gd-note" role="status">
              {value !== '' && q.after ? q.after(reader(a)) : '\u00a0'}
            </p>
            <button type="submit" className="gd-button">
              Next
            </button>
          </>
        )}
        {step > 0 && (
          <button type="button" className="gd-link" onClick={() => window.history.back()}>
            Back
          </button>
        )}
      </form>
    </div>
  )
}

function Answer({ config, a, ask, setAsk, heading, again, onEvent }: { config: Config; a: Answers; ask: string | null; setAsk: (id: string | null) => void; heading: React.RefObject<HTMLHeadingElement | null>; again: () => void; onEvent?: (name: string, detail: string) => void }) {
  const r = config.decide(reader(a))
  const offer = config.offers.find((o) => o.id === r.offer) ?? config.offers[0]
  const asked = config.offers.find((o) => o.id === ask)
  const [said, setSaid] = useState('')
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setSaid(done)
    } catch {
      setSaid('Your browser blocked copying. Use the download.')
    }
  }
  const act = (o: Offer, className: string) =>
    o.href ? (
      <a className={className} href={o.href} onClick={() => onEvent?.('offer', o.id)}>
        {o.action}
      </a>
    ) : (
      <button
        type="button"
        className={className}
        onClick={() => {
          onEvent?.('offer', o.id)
          setAsk(o.id)
        }}
      >
        {o.action}
      </button>
    )
  return (
    <div className="gd gd-done">
      <div className="gd-answer">
        <h1 ref={heading} tabIndex={-1}>
          {r.headline}
        </h1>
        <p className="gd-lead">{r.why}</p>
        {r.lit && (
          <div className="gd-lights" role="img" aria-label={`${r.lit.label}: ${r.lit.count} of ${r.lit.of}`}>
            {Array.from({ length: r.lit.of }, (_, i) => (
              <span key={i} data-lit={i < r.lit!.count || undefined} />
            ))}
            <p>{r.lit.label}</p>
          </div>
        )}
        <button type="button" className="gd-link" onClick={again}>
          Change my answers
        </button>
      </div>
      <section className="gd-plan">
        <div>
          <h2>Do this first</h2>
          <ol>
            {r.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        {r.ask.length > 0 && (
          <div>
            <h2>Ask before you sign</h2>
            <ul>
              {r.ask.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        <p>
          <strong>When to stop.</strong> {r.stop}
        </p>
        <p>
          <button
            type="button"
            className="gd-link"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([toMarkdown(config, a)], { type: 'text/markdown;charset=utf-8' }))
              Object.assign(document.createElement('a'), { href: url, download: 'answer.md' }).click()
              URL.revokeObjectURL(url)
              setSaid('Saved to your downloads.')
            }}
          >
            Download this
          </button>{' '}
          <button type="button" className="gd-link" onClick={() => copy(`${window.location.origin}${window.location.pathname}${toHash(a)}`, 'Link copied.')}>
            Copy a link to it
          </button>{' '}
          <span role="status">{said}</span>
        </p>
      </section>
      <section className="gd-offer">
        <p className="gd-because">{r.because}</p>
        <h2>{offer.name}</h2>
        <p className="gd-lead">{offer.line}</p>
        <ul>
          {offer.gets.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p>
          {act(offer, 'gd-button')} <strong>{offer.price}</strong> {offer.note}
        </p>
        <details>
          <summary>Other ways to go on</summary>
          <ul>
            {config.offers
              .filter((o) => o.id !== offer.id)
              .map((o) => (
                <li key={o.id}>
                  {act(o, 'gd-link')} {o.price}. {o.line}
                </li>
              ))}
          </ul>
        </details>
        {asked && !asked.href && <Request key={asked.id} config={config} offer={asked} a={a} />}
      </section>
    </div>
  )
}

/** A person always sends this. An agent can prepare it, and that is all. */
function Request({ config, offer, a }: { config: Config; offer: Offer; a: Answers }) {
  const [state, setState] = useState<'open' | 'sending' | 'sent' | 'mail'>('open')
  const [error, setError] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [state])
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const message = [`${offer.name}, ${offer.price}`, String(data.get('note') ?? ''), ...config.questions.map((q) => `${q.ask} ${answerText(q, a)}`)].filter(Boolean).join('\n')
    if (!config.endpoint) {
      window.location.href = `mailto:${config.email}?subject=${encodeURIComponent(offer.name)}&body=${encodeURIComponent(message)}`
      return setState('mail')
    }
    setState('sending')
    setError('')
    try {
      const response = await fetch(config.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ offer: offer.id, name: data.get('name'), email: data.get('email'), message, consent: true }) })
      if (!response.ok) throw new Error()
      setState('sent')
    } catch {
      setState('open')
      setError('It did not go through. Your text is still here.')
    }
  }
  if (state === 'sent' || state === 'mail')
    return (
      <h3 ref={title} tabIndex={-1} className="gd-form">
        {state === 'sent' ? 'I have it. Nothing has been charged.' : 'Your email program has the message. Send it from there.'}
      </h3>
    )
  return (
    <form className="gd-form" onSubmit={submit}>
      <h3 ref={title} tabIndex={-1}>
        Where should the answer go?
      </h3>
      {config.endpoint && (
        <>
          <label>
            Your name <input name="name" required maxLength={200} autoComplete="name" />
          </label>
          <label>
            Your email <input name="email" type="email" required maxLength={200} autoComplete="email" />
          </label>
        </>
      )}
      <label>
        Anything I should know first? You can leave this empty. <textarea name="note" rows={3} maxLength={1800} />
      </label>
      {config.endpoint && (
        <label className="gd-consent">
          <input type="checkbox" name="consent" required /> {config.owner} may use this to answer me. My answers go with it.
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="gd-button" disabled={state === 'sending'}>
        {config.endpoint ? 'Send it' : 'Open the email'}
      </button>
    </form>
  )
}

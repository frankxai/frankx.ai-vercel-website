'use client'

import { useEffect, useState } from 'react'

import { CLAIMS } from '../../lib/resource-studio/experience.ts'
import { ADVISORY_NAME, MONEY_BACK, OFFERS, packsFor, priceOf, STEPS, type SessionKey } from '../../lib/resource-studio/offers.ts'
import { CANONICAL_ORIGIN } from '../../lib/resource-studio/routes.ts'
import { Icon, PageLink, useHost, WorkbookLink } from './parts.tsx'
import { Request } from './Request.tsx'
import { Threads, type Thread } from './Threads.tsx'

const PHOTO = {
  src: '/images/resource-studio/frank-workshop-2025.webp',
  width: 1500,
  height: 1125,
}

/** The finished example in one glance: each fact the client brought, joined to what it became. */
function ExchangeSheet({ session }: { session: SessionKey }) {
  const offer = OFFERS[session]
  const pack = packsFor(session)[0]
  const threads: Thread[] = offer.exchange.map((e, i) => ({
    from: `b${i}`,
    to: `r${i}`,
    tone: 'good',
  }))
  return (
    <figure className="rs-paper rs-exchange" aria-label="A finished example">
      <figcaption>Finished example. The client is invented.</figcaption>
      <p className="rs-question">“{pack.question}”</p>
      <div className="rs-pairs">
        <p className="rs-label rs-pair-head" aria-hidden="true">
          You bring
        </p>
        <p className="rs-label rs-pair-head" aria-hidden="true">
          You get back
        </p>
        <ul>
          {offer.exchange.map((e, i) => (
            <li key={e.bring}>
              <p data-thread-column="">
                <span className="rs-sr">You bring: </span>
                <span data-thread-from={`b${i}`}>{e.bring}</span>
              </p>
              <p data-thread-to={`r${i}`}>
                <span className="rs-sr">You get back: </span>
                {e.back}
              </p>
            </li>
          ))}
        </ul>
        <Threads threads={threads} />
      </div>
      <p className="rs-answer">{pack.answer}</p>
    </figure>
  )
}

/** The pack itself, complete, so a buyer can judge the work before paying for it. */
function FullPack({ session }: { session: SessionKey }) {
  const { host } = useHost()
  const packs = packsFor(session)
  const [active, setActive] = useState(packs[0].id)
  const pack = packs.find((p) => p.id === active) ?? packs[0]
  return (
    <>
      {packs.length > 1 && (
        <div className="rs-segments rs-needs-js" role="group" aria-label="Choose an example">
          {packs.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === active} onClick={() => setActive(p.id)}>
              {p.tab}
            </button>
          ))}
        </div>
      )}
      <article className="rs-paper rs-pack" aria-label={`Example: ${pack.tab}`}>
        <p className="rs-situation">{pack.situation}</p>
        <p className="rs-question">“{pack.question}”</p>
        {/* The first pack's answer already stands at the top of the page. */}
        {pack !== packs[0] && <p className="rs-answer">{pack.answer}</p>}
        <div className="rs-points">
          {pack.points.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>
        <h3>{pack.tableTitle}</h3>
        <table>
          <thead>
            <tr>
              {pack.tableHead.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pack.table.map(([a, b, c]) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                <td>
                  <span className="rs-cell-label">{pack.tableHead[1]}: </span>
                  {b}
                </td>
                <td>
                  <span className="rs-cell-label">{pack.tableHead[2]}: </span>
                  {c}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rs-pack-end">
          <div>
            <h3>{pack.exercise.title}</h3>
            {pack.steps ? (
              <ol className="rs-pack-steps">
                {pack.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : (
              <p>{pack.exercise.body}</p>
            )}
          </div>
          <div>
            <h3>Read these</h3>
            <ul>
              {pack.resources.map((r) => (
                <li key={r.href}>
                  {r.href.startsWith('/') ? (
                    host === 'frankx' ? (
                      <a href={r.href} className="rs-text-link">
                        {r.label}
                      </a>
                    ) : (
                      r.label
                    )
                  ) : (
                    <a href={r.href} target="_blank" rel="noopener noreferrer" className="rs-text-link">
                      {r.label}
                      <span className="rs-sr"> (opens in a new tab)</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{pack.offer === 'strategy' ? 'When to stop' : 'Leave out for now'}</h3>
            <p>{pack.leaveOut}</p>
          </div>
        </div>
      </article>
    </>
  )
}

export function OfferPage({ session }: { session: SessionKey }) {
  const { track, host } = useHost()
  const offer = OFFERS[session]
  const other = OFFERS[session === 'strategy' ? 'mentorship' : 'strategy']
  const left = CLAIMS.find((c) => c.id === 'ai-coe')!.period.split(' to ')[1]
  useEffect(() => track('offer_viewed', { offer: session }), [session, track])

  return (
    <>
      <div className="rs-sell">
        <header className="rs-header">
          <div>
            <p className="rs-label">
              {ADVISORY_NAME}, {offer.name}
            </p>
            <h1>{offer.headline}</h1>
            <div className="rs-buy">
              <a href="#request" className="rs-button">
                {offer.action} <Icon name="arrow" />
              </a>
              <p>
                <strong>{priceOf(session)}</strong>
                Asking is free. You pay after we agree a time.
              </p>
            </div>
          </div>
          <div>
            <p className="rs-deck">{offer.intro}</p>
            <div className="rs-byline">
              <img src="/images/resource-studio/frank-byline-2025.webp" width={168} height={168} alt="" />
              <p>
                <strong>With Frank Riemer</strong>
                AI Architect at Oracle® until {left}.{' '}
                <PageLink to="experience" className="rs-text-link">
                  Sources
                </PageLink>
              </p>
            </div>
          </div>
        </header>
        <ExchangeSheet session={session} />
      </div>

      <section aria-labelledby="pack-title" className="rs-packs">
        <div className="rs-packs-head">
          <h2 id="pack-title">Judge the work before you pay for it</h2>
          <p>Two finished packs, at the length you receive. Pick the one closer to you.</p>
        </div>
        <FullPack session={session} />
      </section>

      <section aria-labelledby="ladder-title" className="rs-ladder">
        <div className="rs-packs-head">
          <h2 id="ladder-title">Do it yourself for free, or do it with me</h2>
          <p>You can do every step yourself with the free workbook.{session === 'strategy' && ' The example sheet inside shows a finished one.'} It asks for no email.</p>
        </div>
        <div className="rs-ladder-grid">
          <div className="rs-rung rs-rung-head">
            <span />
            <p>Free</p>
            <p>
              With me, <strong>{priceOf(session).split(' ')[0]}</strong>
            </p>
          </div>
          {offer.ladder.map((r) => (
            <div key={r.part} className="rs-rung">
              <h3>{r.part}</h3>
              <p>
                <span className="rs-sr">Free: </span>
                {r.free}
              </p>
              <p>
                <span className="rs-sr">With me: </span>
                {r.paid}
              </p>
            </div>
          ))}
          <div className="rs-rung rs-rung-end">
            <span />
            <div>
              <WorkbookLink book={offer.workbook} from="offer" className="rs-text-link">
                Download the workbook
              </WorkbookLink>
              {host === 'frankx' && (
                <a href={offer.free.path} className="rs-text-link">
                  Open the {offer.free.label.toLowerCase()}
                </a>
              )}
            </div>
            <div>
              <a href="#request" className="rs-button">
                {offer.action} <Icon name="arrow" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="rs-who" aria-labelledby="who-title">
        <figure>
          <img
            src={PHOTO.src}
            width={PHOTO.width}
            height={PHOTO.height}
            alt="Frank Riemer explaining an idea beside a flip chart, facing the people in the room"
            loading="lazy"
          />
          <figcaption>Leading a workshop, 2025</figcaption>
        </figure>
        <div>
          <h2 id="who-title">You work with&nbsp;me, Frank&nbsp;Riemer</h2>
          <p>
            Until {left} I was an AI Architect in Oracle®’s AI Center of Excellence for Europe, the Middle East and Africa. Today I work
            independently from Amsterdam and I am an Impact Fellow at the University of Amsterdam.
          </p>
          <p>I work alone, and nobody else joins the call. I read your message, run the session and write the pack.</p>
          <p>
            You can also open and run my work on this subject:{' '}
            <a href={offer.code.href} target="_blank" rel="noopener noreferrer" className="rs-text-link">
              {offer.code.label}
              <span className="rs-sr"> (opens in a new tab)</span>
            </a>
            .
          </p>
          <p>
            <PageLink to="experience" className="rs-text-link">
              Check my experience, with sources
            </PageLink>
          </p>
        </div>
      </section>

      <section className="rs-ruled" aria-labelledby="how-title">
        <h2 id="how-title">From your message to the written pack</h2>
        <ol className="rs-stages">
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="rs-promise-line">
          {MONEY_BACK} For anything else the{' '}
          <a href={host === 'frankx' ? '/legal/refund' : `${CANONICAL_ORIGIN}/legal/refund`} className="rs-text-link">
            refund policy
          </a>{' '}
          applies, and your legal rights as a consumer stay as they are.
        </p>
      </section>

      <div className="rs-covers">
        <section aria-labelledby="included-title">
          <h2 id="included-title">What {priceOf(session).split(' ')[0]} covers</h2>
          <dl className="rs-timeline">
            {offer.includes.map((stage) => (
              <div key={stage.when}>
                <dt>{stage.when}</dt>
                <dd>
                  {stage.items.map((i) => (
                    <p key={i}>{i}</p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="limits-title">
          <h2 id="limits-title">What it does not</h2>
          <ul className="rs-plain">
            {offer.limits.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rs-ruled rs-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Before you send it</h2>
        <dl>
          {offer.questions.map((x) => (
            <div key={x.q}>
              <dt>{x.q}</dt>
              <dd>{x.a}</dd>
            </div>
          ))}
          <div>
            <dt>{session === 'strategy' ? 'This is about my own career' : 'This is a decision for a company'}</dt>
            <dd>
              Take the other session.{' '}
              <PageLink to={other.key} className="rs-text-link">
                {other.promise.replace(/\.$/, '')}
              </PageLink>
              , {priceOf(other.key)}.
            </dd>
          </div>
        </dl>
      </section>

      <Request session={session} />

      <p className="rs-note rs-independence">
        FrankX is independent. It is not affiliated with, endorsed by or sponsored by Oracle or the University of Amsterdam.
      </p>
    </>
  )
}

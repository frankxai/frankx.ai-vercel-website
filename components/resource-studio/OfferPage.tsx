'use client'

import { useEffect, useState } from 'react'

import { CLAIMS } from '../../lib/resource-studio/experience.ts'
import { CAREER_LETTER, careerSummary, LETTERS, letterSummary } from '../../lib/resource-studio/letter.ts'
import { ADVISORY_NAME, MONEY_BACK, OFFERS, packsFor, priceOf, STEPS, type SessionKey } from '../../lib/resource-studio/offers.ts'
import { CANONICAL_ORIGIN } from '../../lib/resource-studio/routes.ts'
import { asLetter, CareerSheet, DecisionSheet, type LetterDraft } from './Letter.tsx'
import { Icon, PageLink, useHost, WorkbookLink } from './parts.tsx'
import { Request, type Way } from './Request.tsx'
import { SprintVerdict, Ways } from './Ways.tsx'

const PHOTO = {
  src: '/images/resource-studio/frank-workshop-2025.webp',
  width: 1500,
  height: 1125,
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
        <p className="rs-answer">{pack.answer}</p>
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
  const { track, host, sprintOpen } = useHost()
  const [draft, setDraft] = useState<LetterDraft>(LETTERS[0].letter)
  const [career, setCareer] = useState(CAREER_LETTER)
  const [used, setUsed] = useState<'sample' | 'own' | null>(null)
  const [way, setWay] = useState<Way>('unsure')
  const letter = asLetter(draft)
  const offer = OFFERS[session]
  const other = OFFERS[session === 'strategy' ? 'mentorship' : 'strategy']
  const left = CLAIMS.find((c) => c.id === 'ai-coe')!.period.split(' to ')[1]
  useEffect(() => track('offer_viewed', { offer: session }), [session, track])
  const touch = (kind: 'sample' | 'own') => {
    if (used === kind || used === 'own') return
    setUsed(kind)
    track('resource_used', { resource: 'letter', with: kind })
  }
  // The example never travels. Only a letter the reader changed goes with the request.
  const own = used !== 'own' ? undefined : session === 'mentorship' ? careerSummary(career) : letter ? letterSummary(letter) : undefined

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
              <a href="#letter-title" className="rs-button">
                {session === 'strategy' ? 'Put in my numbers' : 'Put in my situation'} <Icon name="down" />
              </a>
              <p>
                <strong>Free, and you get the answer here</strong>
                <a href={session === 'strategy' ? '#ways-title' : '#ladder-title'} className="rs-text-link">
                  See what I add and what it costs
                </a>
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
        {session === 'strategy' ? (
          <DecisionSheet
            draft={draft}
            onChange={(d) => {
              touch('own')
              setDraft(d)
            }}
            onPreset={(_, d) => {
              touch('sample')
              setDraft(d)
            }}
          />
        ) : (
          <CareerSheet
            letter={career}
            onChange={(c) => {
              touch('own')
              setCareer(c)
            }}
          />
        )}
        <p className="rs-note rs-letter-foot">
          {session === 'strategy'
            ? 'The three examples are invented. The sum allows two years to earn the price back and leaves out running costs. '
            : 'The example is invented. '}
          Nothing you type here leaves your browser until you send it to me.
        </p>
      </div>

      {session === 'strategy' && <Ways letter={letter} onChoose={setWay} />}
      {session === 'strategy' && sprintOpen && <SprintVerdict example={LETTERS[0].letter} />}

      <section aria-labelledby="pack-title" className="rs-packs">
        <div className="rs-packs-head">
          <h2 id="pack-title">{session === 'strategy' ? 'Read what a session gives you' : 'Judge the work before you pay for it'}</h2>
          <p>Two finished packs, invented and at the length you receive. Pick the one closer to you.</p>
        </div>
        <FullPack session={session} />
      </section>

      {session === 'mentorship' && (
      <section aria-labelledby="ladder-title" className="rs-ladder">
        <div className="rs-packs-head">
          <h2 id="ladder-title">Do it yourself for free, or do it with me</h2>
          <p>You can do every step yourself with the free workbook. It asks for no email.</p>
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
      )}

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
        <h2 id="how-title">{session === 'strategy' ? 'How a session runs' : 'From your message to the written pack'}</h2>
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
          <h2 id="included-title">What the session covers</h2>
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
          {session === 'strategy' && sprintOpen && (
            <div>
              <dt>What happens to the cases we send for a sprint</dt>
              <dd>
                You take out names and personal details first. Before you send anything I tell you which model provider will process them. I use the cases for this test only and delete them once
                you have the verdict.
              </dd>
            </div>
          )}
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
              .
            </dd>
          </div>
        </dl>
      </section>

      <Request session={session} letter={own} way={way} onWay={setWay} />

      <p className="rs-note rs-independence">
        FrankX is independent. It is not affiliated with, endorsed by or sponsored by Oracle or the University of Amsterdam.
      </p>
    </>
  )
}

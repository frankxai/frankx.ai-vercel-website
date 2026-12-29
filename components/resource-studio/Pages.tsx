'use client'

import { useEffect } from 'react'

import { CLAIMS, INDEPENDENCE, STANDING_LABEL, TRADEMARK_CREDIT } from '../../lib/resource-studio/experience.ts'
import { ADVISORY_NAME, OFFERS, priceLabel, REQUEST_TERMS } from '../../lib/resource-studio/offers.ts'
import { CANONICAL_ORIGIN, EXISTING_RESOURCES, type PageId } from '../../lib/resource-studio/routes.ts'
import { Header, Icon, PageLink, RequestLink, useHost } from './parts.tsx'
import { Threads, type Thread } from './Threads.tsx'

const TOOLS: ReadonlyArray<{ id: Extract<PageId, 'commitment-check' | 'where-to-run'>; name: string; line: string; action: string; alt: string }> = [
  {
    id: 'commitment-check',
    name: 'Commitment check',
    line: 'Find the owners, deadlines and dates that do not match your notes, before your client reads them.',
    action: 'Check a draft',
    alt: 'Three lines of meeting notes joined to four lines of a draft. Two threads are broken: a Monday deadline and a May launch the notes never agreed.',
  },
  {
    id: 'where-to-run',
    name: 'Where to run it',
    line: 'See which hosting options your data, contracts and people rule out, then compare an API with running it yourself.',
    action: 'Decide where it runs',
    alt: 'Four hosting options. Personal data that must stay in the EU rules out the standard API, and an untested model rules out both self-run options.',
  },
]

export function Home() {
  return (
    <>
      <Header title="Check an AI draft. Decide where your AI runs.">
        Two tools for the moment before you put your name to something. They run in your browser, and what you type stays there.
      </Header>
      <div className="rs-shelf">
        {TOOLS.map((t) => (
          <article key={t.id}>
            <picture>
              <source media="(max-width: 700px)" srcSet={`/images/resource-studio/${t.id}-square.webp`} width={1080} height={1080} />
              <img src={`/images/resource-studio/${t.id}-wide.webp`} width={1600} height={900} alt={t.alt} fetchPriority={t.id === 'commitment-check' ? 'high' : undefined} loading={t.id === 'commitment-check' ? undefined : 'lazy'} />
            </picture>
            <div>
              <h2>{t.name}</h2>
              <p>{t.line}</p>
              <PageLink to={t.id} className="rs-button">
                {t.action} <Icon name="arrow" />
              </PageLink>
            </div>
          </article>
        ))}
      </div>
      <section className="rs-split" aria-labelledby="home-advisory">
        <h2 id="home-advisory">{ADVISORY_NAME}</h2>
        <div>
          <p>Some decisions need a second person in the room. I work one to one with people who own one: a single session to settle it, or four weeks to build it.</p>
          <p>
            <PageLink to="advisory" className="rs-text-link">
              See both ways to work together
            </PageLink>
          </p>
        </div>
      </section>
    </>
  )
}

const PHOTO = { src: '/images/resource-studio/frank-workshop-2025.webp', width: 1500, height: 1125 }

export function Advisory() {
  const { track } = useHost()
  useEffect(() => {
    const seen = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const offer = (e.target as HTMLElement).dataset.offer
          if (!e.isIntersecting || !offer || seen.has(offer)) continue
          seen.add(offer)
          track('offer_viewed', { offer })
        }
      },
      { threshold: 0.35 },
    )
    document.querySelectorAll('[data-offer]').forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [track])

  return (
    <>
      <div className="rs-opening">
        <Header title="Settle an AI decision, or build the system, with Frank">
          I’m Frank Riemer, an AI Architect in Amsterdam. {ADVISORY_NAME} is me, working one to one with the person who owns the result.
        </Header>
        <figure>
          <img src={PHOTO.src} width={PHOTO.width} height={PHOTO.height} alt="Frank Riemer explaining an idea beside a flip chart, facing the people in the room" fetchPriority="high" />
          <figcaption>Leading a workshop, 2025</figcaption>
        </figure>
      </div>

      {OFFERS.map((o, i) => (
        <section key={o.id} id={o.id} className="rs-offer" data-offer={o.id} aria-labelledby={`${o.id}-title`}>
          <div>
            <h2 id={`${o.id}-title`}>{o.name}</h2>
            <p className="rs-promise">{o.promise}</p>
            <p>{o.forWhom}</p>
            <p className="rs-terms">
              <strong>{o.format}</strong>
              {priceLabel(o.price)}
            </p>
            <RequestLink offerId={o.id} from="advisory" quiet={i > 0} />
          </div>
          <dl className="rs-timeline">
            {o.steps.map((s) => (
              <div key={s.when}>
                <dt>{s.when}</dt>
                <dd>{s.what}</dd>
              </div>
            ))}
            <div>
              <dt>Not included</dt>
              <dd>{o.notIncluded}</dd>
            </div>
          </dl>
        </section>
      ))}

      <section className="rs-split" aria-labelledby="advisory-terms">
        <h2 id="advisory-terms">Before you write</h2>
        <div>
          <p>{REQUEST_TERMS}</p>
          <p>
            Want to see how I think first? Try a tool, or read{' '}
            <PageLink to="experience" className="rs-text-link">
              my experience with its sources
            </PageLink>
            .
          </p>
          <p className="rs-note">{INDEPENDENCE}</p>
        </div>
      </section>
    </>
  )
}

const CLAIM_THREADS: Thread[] = CLAIMS.map((c) => ({ from: `c-${c.id}`, to: `s-${c.id}`, tone: 'good' }))

export function Experience() {
  return (
    <>
      <Header title="Enterprise AI experience you can check">
        Each role is tied to a public source, whose word it is, and what it does not show. Work I cannot source publicly is not listed.
      </Header>
      <div className="rs-link-pair rs-claims">
        {CLAIMS.map((c) => (
          <article key={c.id}>
            <div data-thread-column="">
              <p className="rs-label">{c.period}</p>
              <h2>
                <span data-thread-from={`c-${c.id}`}>{c.statement}</span>
              </h2>
              <p>{c.detail}</p>
              <p className="rs-note">{c.limit}</p>
            </div>
            <div className="rs-source" data-thread-to={`s-${c.id}`}>
              <p className="rs-label">{STANDING_LABEL[c.standing]}</p>
              <a href={c.source.url} target="_blank" rel="noopener noreferrer" className="rs-text-link">
                {c.source.label} <Icon name="out" />
                <span className="rs-sr"> (opens in a new tab)</span>
              </a>
              <p className="rs-note">
                {c.source.published}. Checked{' '}
                <time dateTime={c.source.checkedOn}>{new Date(`${c.source.checkedOn}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>.
              </p>
            </div>
          </article>
        ))}
        <Threads threads={CLAIM_THREADS} />
      </div>
      <section className="rs-split" aria-labelledby="independence">
        <h2 id="independence">Independence</h2>
        <div>
          <p>{INDEPENDENCE}</p>
          <p className="rs-note">{TRADEMARK_CREDIT}</p>
          <p>
            <PageLink to="advisory" className="rs-text-link">
              Work with me
            </PageLink>
          </p>
        </div>
      </section>
    </>
  )
}

export const existingLinks = EXISTING_RESOURCES.map((r) => ({ ...r, href: `${CANONICAL_ORIGIN}${r.path}` }))

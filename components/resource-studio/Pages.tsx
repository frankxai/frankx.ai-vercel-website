'use client'

import { CLAIMS, INDEPENDENCE, STANDING_LABEL, TRADEMARK_CREDIT } from '../../lib/resource-studio/experience.ts'
import { ADVISORY_NAME, minutesOf, OFFER_LIST, WORKBOOKS, type WorkbookId } from '../../lib/resource-studio/offers.ts'
import { CANONICAL_ORIGIN, EXISTING_RESOURCES, FRANKX_TOOLS, type PageId } from '../../lib/resource-studio/routes.ts'
import { Header, Icon, OfferLink, PageLink, useHost, WorkbookLink } from './parts.tsx'
import { Payback } from './Payback.tsx'
import { Threads, type Thread } from './Threads.tsx'

const TOOLS: ReadonlyArray<{ id: Extract<PageId, 'commitment-check' | 'where-to-run'>; name: string; line: string; action: string; alt: string }> = [
  {
    id: 'commitment-check',
    name: 'Commitment check',
    line: 'Find the owners and dates that do not match your notes, before your client reads them.',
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
  const { host, Link, offersOpen } = useHost()
  return (
    <>
      <Header title="See when an AI build would pay for itself">
        Put in your own numbers before you sign. No account, no email, and what you type stays in your browser.
      </Header>
      <Payback />
      <div className="rs-shelf">
        {TOOLS.map((t) => (
          <article key={t.id}>
            <picture>
              <source media="(max-width: 700px)" srcSet={`/images/resource-studio/${t.id}-square.webp`} width={1080} height={1080} />
              <img src={`/images/resource-studio/${t.id}-wide.webp`} width={1600} height={900} alt={t.alt} loading="lazy" />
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
      {host === 'frankx' && (
        <ul className="rs-more">
          {FRANKX_TOOLS.map((t) => (
            <li key={t.path}>
              <img src={t.cover} width={1600} height={1000} alt="" loading="lazy" />
              <h2>
                <Link href={t.path}>{t.label}</Link>
              </h2>
              <p>{t.line}</p>
            </li>
          ))}
        </ul>
      )}
      <section className="rs-ruled rs-books" aria-labelledby="home-books">
        <h2 id="home-books">Take the work with you</h2>
        <ul>
          {(Object.keys(WORKBOOKS) as WorkbookId[]).map((id) => (
            <li key={id}>
              <h3>{WORKBOOKS[id].name}</h3>
              <p>{WORKBOOKS[id].line}</p>
              <WorkbookLink book={id} from="home" className="rs-text-link">
                Download the {id === 'decision' ? 'decision' : '30-day'} workbook
              </WorkbookLink>
            </li>
          ))}
        </ul>
      </section>
      {offersOpen && (
        <section className="rs-offers" aria-labelledby="home-advisory">
          <div className="rs-offers-head">
            <p className="rs-label">{ADVISORY_NAME}</p>
            <h2 id="home-advisory">Work through it with me, one to one</h2>
            <p>I read what you send before we talk, and you get my answer in writing.</p>
          </div>
          <ul>
            {OFFER_LIST.map((o) => (
              <li key={o.key} className="rs-paper">
                <p className="rs-label">{o.name}</p>
                <h3>{o.headline}</h3>
                <ul className="rs-ticks">
                  {o.leaveWith.map((x) => (
                    <li key={x}>
                      <Icon name="check" /> {x}
                    </li>
                  ))}
                </ul>
                <div className="rs-buy">
                  <OfferLink session={o.key} from="home" className="rs-button">
                    See a finished example <Icon name="arrow" />
                  </OfferLink>
                  <p>
                    <strong>Read it before you decide</strong>
                    {minutesOf(o.key)} minutes, one to one
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

const CLAIM_THREADS: Thread[] = CLAIMS.map((c) => ({ from: `c-${c.id}`, to: `s-${c.id}`, tone: 'good' }))

export function Experience() {
  const { offersOpen } = useHost()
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
          {offersOpen && (
            <p>
              <OfferLink session="strategy" from="experience" className="rs-text-link">
                See what a session gives you
              </OfferLink>
            </p>
          )}
        </div>
      </section>
    </>
  )
}

export const existingLinks = EXISTING_RESOURCES.map((r) => ({ ...r, href: `${CANONICAL_ORIGIN}${r.path}` }))

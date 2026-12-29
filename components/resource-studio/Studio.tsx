'use client'

import type { ComponentType, ReactNode } from 'react'

import type { Track } from '../../lib/resource-studio/events.ts'
import { OFFERS } from '../../lib/resource-studio/offers.ts'
import { hrefFor, pageById, type Host, type PageId } from '../../lib/resource-studio/routes.ts'
import { CommitmentCheck } from './CommitmentCheck.tsx'
import { Advisory, existingLinks, Experience, Home } from './Pages.tsx'
import { HostProvider, Icon, PageLink, useHost, type StudioHost } from './parts.tsx'
import { WhereToRun } from './WhereToRun.tsx'

const BODY: Record<PageId, ComponentType> = {
  home: Home,
  'commitment-check': CommitmentCheck,
  'where-to-run': WhereToRun,
  advisory: Advisory,
  experience: Experience,
}

function Item({ id, page }: { id: PageId; page: PageId }) {
  return (
    <li>
      <PageLink to={id} current={id === page}>
        {pageById(id).nav}
      </PageLink>
    </li>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rs-group">
      <p>{title}</p>
      <ul>{children}</ul>
    </div>
  )
}

function Navigation({ page }: { page: PageId }) {
  const { host } = useHost()
  return (
    <>
      <Group title="Tools">
        <Item id="home" page={page} />
        <Item id="commitment-check" page={page} />
        <Item id="where-to-run" page={page} />
      </Group>
      <Group title="Work with Frank">
        <Item id="advisory" page={page} />
        {OFFERS.map((o) => (
          <li key={o.id} className="rs-sub">
            <a href={`${hrefFor('advisory', host)}#${o.id}`}>{o.name}</a>
          </li>
        ))}
        <Item id="experience" page={page} />
      </Group>
      <Group title="Also on frankx.ai">
        {existingLinks.map((r) => (
          <li key={r.href}>
            <a href={host === 'frankx' ? r.path : r.href}>{r.label}</a>
          </li>
        ))}
      </Group>
    </>
  )
}

function Brand() {
  return (
    <PageLink to="home" className="rs-brand">
      FrankX <span>Resources</span>
    </PageLink>
  )
}

/** `after` is where frankx.ai keeps its existing resource directory, so /resources loses no links. */
export function Studio({ page, host, track, Link, after }: { page: PageId; host: Host; track: Track; Link?: StudioHost['Link']; after?: ReactNode }) {
  const Body = BODY[page]
  return (
    <HostProvider host={host} track={track} Link={Link}>
      <div className="rs" data-host={host}>
        <a href="#rs-main" className="rs-skip">
          {host === 'frankx' ? 'Skip the resources menu' : 'Skip to content'}
        </a>
        <aside className="rs-side">
          {host === 'experiment' && <Brand />}
          <nav aria-label="Resources">
            <Navigation page={page} />
          </nav>
        </aside>
        <nav className="rs-top" aria-label="Resources menu">
          <Brand />
          <details>
            <summary>
              <Icon name="menu" /> Menu
            </summary>
            <div className="rs-menu">
              <Navigation page={page} />
            </div>
          </details>
        </nav>
        <main id="rs-main" tabIndex={-1} className="rs-main">
          <Body />
          {after}
        </main>
      </div>
    </HostProvider>
  )
}

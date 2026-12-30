'use client'

import type { ComponentType, ReactNode } from 'react'

import { FRANKX_TOOLS, hrefFor, pageById, type PageId } from '../../lib/resource-studio/routes.ts'
import { CommitmentCheck } from './CommitmentCheck.tsx'
import { OfferPage } from './OfferPage.tsx'
import { existingLinks, Experience, Home } from './Pages.tsx'
import { HostProvider, Icon, PageLink, useHost, type StudioHost } from './parts.tsx'
import { WhereToRun } from './WhereToRun.tsx'

const BODY: Record<PageId, ComponentType> = {
  home: Home,
  'commitment-check': CommitmentCheck,
  'where-to-run': WhereToRun,
  strategy: () => <OfferPage session="strategy" />,
  mentorship: () => <OfferPage session="mentorship" />,
  experience: Experience,
}

function Item({ id, current }: { id: PageId; current: string }) {
  const { host } = useHost()
  return (
    <li>
      <PageLink to={id} current={hrefFor(id, host) === current}>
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

function Navigation({ current }: { current: string }) {
  const { host, Link, studioOpen, offersOpen } = useHost()
  return (
    <>
      <Group title="Tools">
        <Item id="home" current={current} />
        {host === 'frankx' && studioOpen && (
          <li>
            <Link href="/decide">Is this AI worth it</Link>
          </li>
        )}
        {studioOpen && (
          <>
            <Item id="commitment-check" current={current} />
            <Item id="where-to-run" current={current} />
          </>
        )}
        {host === 'frankx' && studioOpen && (
          <li>
            <Link href="/resources/twenty-cases" aria-current={current === '/resources/twenty-cases' ? 'page' : undefined}>
              20-case test
            </Link>
          </li>
        )}
        {host === 'frankx' &&
          FRANKX_TOOLS.map((t) => (
            <li key={t.path}>
              <Link href={t.path} aria-current={t.path === current ? 'page' : undefined}>
                {t.label}
              </Link>
            </li>
          ))}
      </Group>
      {(offersOpen || studioOpen) && (
        <Group title="FrankX Advisory">
          {offersOpen && (
            <>
              <Item id="strategy" current={current} />
              <Item id="mentorship" current={current} />
            </>
          )}
          <Item id="experience" current={current} />
        </Group>
      )}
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
  const { host } = useHost()
  // frankx.ai already shows the name in its own header.
  return (
    <PageLink to="home" className="rs-brand">
      {host === 'experiment' && 'FrankX '}
      <span>Resources</span>
    </PageLink>
  )
}

export type StudioProps = StudioHost & {
  /** A page of the studio, or the address of another tool that brings its own `children`. */
  page: PageId | { href: string }
  children?: ReactNode
  /** Where frankx.ai keeps its existing resource directory, so /resources loses no links. */
  after?: ReactNode
}

export function Studio({ page, children, after, ...host }: StudioProps) {
  const Body = typeof page === 'string' ? BODY[page] : null
  const current = typeof page === 'string' ? hrefFor(page, host.host) : page.href
  return (
    <HostProvider value={host}>
      <div className="rs-shell" data-host={host.host}>
        <a href="#rs-main" className="rs-skip">
          {host.host === 'frankx' ? 'Skip the resources menu' : 'Skip to content'}
        </a>
        <aside className="rs rs-side">
          {host.host === 'experiment' && <Brand />}
          <nav aria-label="Resources">
            <Navigation current={current} />
          </nav>
        </aside>
        <nav className="rs rs-top" aria-label="Resources menu">
          <Brand />
          <details>
            <summary>
              <Icon name="menu" /> Menu
            </summary>
            <div className="rs-menu">
              <Navigation current={current} />
            </div>
          </details>
        </nav>
        {/* Another tool keeps its own type styles, so it stays outside the `rs` scope. */}
        <main id="rs-main" tabIndex={-1} className={Body ? 'rs rs-main' : 'rs-main rs-guest'}>
          {Body ? <Body /> : children}
          {after}
        </main>
      </div>
    </HostProvider>
  )
}

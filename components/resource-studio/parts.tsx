'use client'

import { createContext, useContext, useState, type ComponentType, type ReactNode } from 'react'

import type { Track } from '../../lib/resource-studio/events.ts'
import { ADDS, minutesOf, priceOf, WORKBOOKS, type SessionKey, type WorkbookId } from '../../lib/resource-studio/offers.ts'
import { hrefFor, pageById, type Host, type PageId } from '../../lib/resource-studio/routes.ts'
import { saveSessionContext } from '../../lib/sessions/context.ts'

type LinkProps = { href: string; className?: string; children: ReactNode; onClick?: () => void; 'aria-current'?: 'page' }
const PlainLink = (props: LinkProps) => <a {...props} />

export type SessionRequest = { session: SessionKey; name: string; email: string; question: string; wants?: string; zone: string; consent: true; attached?: string }
export type SendRequest = (request: SessionRequest) => Promise<{ ok: true; confirmed: boolean } | { ok: false; error: string }>

/** What differs between the two hosts: navigation, where an event goes, how a request leaves, what is open. */
export type StudioHost = {
  host: Host
  track: Track
  Link: ComponentType<LinkProps>
  /** null when the host has no request endpoint. The form then opens an email draft. */
  send: SendRequest | null
  studioOpen: boolean
  offersOpen: boolean
  /** The decision sprint has its own switch, so the sessions can open first. */
  sprintOpen: boolean
}
export const EXPERIMENT_HOST: StudioHost = { host: 'experiment', track: () => undefined, Link: PlainLink, send: null, studioOpen: true, offersOpen: true, sprintOpen: true }
const HostContext = createContext<StudioHost>(EXPERIMENT_HOST)

export function HostProvider({ value, children }: { value: StudioHost; children: ReactNode }) {
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>
}
export const useHost = () => useContext(HostContext)

export function PageLink({ to, children, className, current, onClick }: { to: PageId; children: ReactNode; className?: string; current?: boolean; onClick?: () => void }) {
  const { host, Link } = useHost()
  return (
    <Link href={hrefFor(to, host)} className={className} onClick={onClick} aria-current={current ? 'page' : undefined}>
      {children}
    </Link>
  )
}

const ICONS = {
  check: 'M4 10.5 8 14.5 16 5.5',
  cross: 'M5 5 15 15M15 5 5 15',
  open: 'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM10 7v3.5l2.2 1.6',
  arrow: 'M4 10h12M11 5l5 5-5 5',
  out: 'M7 4h9v9M16 4 5 15',
  down: 'M5 8l5 5 5-5',
  menu: 'M3 6h14M3 10h14M3 14h14',
} as const

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="rs-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Header({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="rs-header">
      <h1>{title}</h1>
      <p className="rs-deck">{children}</p>
    </header>
  )
}

/** Copy and download, with the outcome announced. Both work on text already in the page. */
export function TakeAway({ text, filename, label, onExport }: { text: () => string; filename: string; label: string; onExport: () => void }) {
  const [status, setStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setStatus('Copied.')
      onExport()
    } catch {
      setStatus('Your browser blocked copying. Use the download instead.')
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([text()], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setStatus(`Saved as ${filename}.`)
    onExport()
  }
  return (
    <div className="rs-actions rs-needs-js">
      <button type="button" className="rs-button" onClick={download}>
        Download {label}
      </button>
      <button type="button" className="rs-quiet" onClick={copy}>
        Copy {label}
      </button>
      <span role="status" className="rs-status">
        {status}
      </span>
    </div>
  )
}

export type StartedFrom = 'commitment-check' | 'where-to-run' | 'payback' | 'home' | 'experience'

/** Opens an offer page and says where the reader came from. */
export function OfferLink({ session, from, context, className, children }: { session: SessionKey; from: StartedFrom; context?: () => string; className: string; children: ReactNode }) {
  const { track } = useHost()
  return (
    <PageLink
      to={session}
      className={className}
      onClick={() => {
        track('resource_offer_opened', { resource: from, offer: session })
        if (context) saveSessionContext(session, from, context())
      }}
    >
      {children}
    </PageLink>
  )
}

/** A free workbook. A plain link, so it works without a script. */
export function WorkbookLink({ book, from, className, children }: { book: WorkbookId; from: StartedFrom | 'offer'; className: string; children: ReactNode }) {
  const { track } = useHost()
  return (
    <a href={WORKBOOKS[book].file} download className={className} onClick={() => track('workbook_downloaded', { workbook: book, from })}>
      {children}
      <span className="rs-sr"> (Excel file)</span>
    </a>
  )
}

/** The one invitation at the end of a tool. `context` is the result the reader may choose to send. */
export function Invitation({ title, children, from, context }: { title: string; children: ReactNode; from: 'commitment-check' | 'where-to-run'; context?: () => string }) {
  const { offersOpen } = useHost()
  if (!offersOpen) return null
  return (
    <section className="rs-invite" aria-labelledby="rs-invite-title">
      <div>
        <h2 id="rs-invite-title">{title}</h2>
        <p>{children}</p>
      </div>
      <div>
        <h3>
          What {minutesOf('strategy')} minutes with me adds
        </h3>
        <ul className="rs-ticks">
          {ADDS[from].map((a) => (
            <li key={a}>
              <Icon name="check" /> {a}
            </li>
          ))}
        </ul>
        <div className="rs-buy">
          <OfferLink session="strategy" from={from} context={context} className="rs-button">
            See a finished example <Icon name="arrow" />
          </OfferLink>
          <p>
            <strong>{priceOf('strategy')}</strong>
            Asking is free.
          </p>
        </div>
      </div>
    </section>
  )
}

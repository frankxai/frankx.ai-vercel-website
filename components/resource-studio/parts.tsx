'use client'

import { createContext, useContext, useState, type ComponentType, type ReactNode } from 'react'

import type { Track } from '../../lib/resource-studio/events.ts'
import { offerById, priceLabel, REQUEST_TERMS, requestHref, type OfferId } from '../../lib/resource-studio/offers.ts'
import { hrefFor, pageById, type Host, type PageId } from '../../lib/resource-studio/routes.ts'

type LinkProps = { href: string; className?: string; children: ReactNode; 'aria-current'?: 'page' }
const PlainLink = (props: LinkProps) => <a {...props} />

/** What differs between the two hosts: how a link navigates and where an event goes. */
export type StudioHost = { host: Host; track: Track; Link: ComponentType<LinkProps> }
const HostContext = createContext<StudioHost>({ host: 'experiment', track: () => undefined, Link: PlainLink })

export function HostProvider({ host, track, Link = PlainLink, children }: { host: Host; track: Track; Link?: StudioHost['Link']; children: ReactNode }) {
  return <HostContext.Provider value={{ host, track, Link }}>{children}</HostContext.Provider>
}
export const useHost = () => useContext(HostContext)

export function PageLink({ to, children, className, current }: { to: PageId; children: ReactNode; className?: string; current?: boolean }) {
  const { host, Link } = useHost()
  return (
    <Link href={hrefFor(to, host)} className={className} aria-current={current ? 'page' : undefined}>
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

export type StartedFrom = 'commitment-check' | 'where-to-run' | 'advisory' | 'experience' | 'home'

export function RequestLink({ offerId, from, quiet }: { offerId: OfferId; from: StartedFrom; quiet?: boolean }) {
  const { track } = useHost()
  const offer = offerById(offerId)
  return (
    <a
      className={quiet ? 'rs-button rs-button-outline' : 'rs-button'}
      href={requestHref(offer, pageById(from).nav)}
      onClick={() => track('offer_request_started', { offer: offer.id, from })}
    >
      {offer.action} <Icon name="arrow" />
    </a>
  )
}

/** The one invitation at the end of a tool. */
export function Invitation({ title, children, from }: { title: string; children: ReactNode; from: StartedFrom }) {
  const offer = offerById('private-ai-strategy')
  return (
    <section className="rs-invite" aria-labelledby="rs-invite-title">
      <div>
        <h2 id="rs-invite-title">{title}</h2>
        <p>{children}</p>
      </div>
      <div>
        <p className="rs-terms">
          <strong>{offer.name}</strong>
          {offer.format}. {priceLabel(offer.price)}.
        </p>
        <RequestLink offerId={offer.id} from={from} />
        <p className="rs-note">{REQUEST_TERMS}</p>
      </div>
    </section>
  )
}

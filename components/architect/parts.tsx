'use client'

import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy, Download, Printer } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { trackEvent } from '@/lib/analytics'
import type { ResolvedOffer } from '@/lib/architect/offers'

export const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-void'
export const PRIMARY = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-7 text-base font-semibold text-black transition-colors hover:bg-emerald-300 motion-reduce:transition-none ${FOCUS}`
export const QUIET = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm font-medium text-white/85 transition-colors hover:border-white/35 hover:text-white motion-reduce:transition-none ${FOCUS}`

export const HEADING = 'scroll-mt-32 text-balance font-display font-semibold tracking-[-0.035em] text-white focus:outline-none'

export function KeepIt({ name, markdown }: { name: string; markdown: () => string }) {
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown())
      setCopied('yes')
      trackEvent('architect_kept', { method: 'copy' })
    } catch {
      setCopied('no')
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'blueprint'}.md`
    link.click()
    URL.revokeObjectURL(url)
    trackEvent('architect_kept', { method: 'download' })
  }
  const print = () => {
    trackEvent('architect_kept', { method: 'print' })
    window.print()
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={QUIET}>
          {copied === 'yes' ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied === 'yes' ? 'Copied' : 'Copy'}
        </button>
        <button type="button" onClick={download} className={QUIET}><Download className="h-4 w-4" aria-hidden />Download</button>
        <button type="button" onClick={print} className={QUIET}><Printer className="h-4 w-4" aria-hidden />Print</button>
      </div>
      <p role="status" className="mt-2 text-sm text-white/70">
        {copied === 'no' ? 'Your browser blocked copying. Use Download.' : ''}
      </p>
    </div>
  )
}

export const APPEAR = 'motion-safe:animate-[fadeIn_240ms_ease-out]'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`border-t border-[#171915]/15 pt-5 ${APPEAR}`}>
      <h3 className="text-sm font-semibold text-[#171915]">{title}</h3>
      <div className="mt-2 space-y-2 text-[0.95rem] leading-7 text-[#3b3f37]">{children}</div>
    </section>
  )
}

export function NextStep({ offer, why }: { offer: ResolvedOffer; why: string }) {
  const track = () => trackEvent('architect_offer_opened', { offer: offer.id, kind: offer.kind })
  const look = 'mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#171915] px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#e8e1d2] motion-reduce:transition-none print:hidden'
  return (
    <section className={`rounded-3xl bg-[#e8e1d2] p-5 sm:p-6 ${APPEAR}`}>
      <h3 className="text-sm font-semibold text-[#4e5149]">One next step</h3>
      <p className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.01em]">{offer.title}</p>
      <p className="mt-2 text-[0.95rem] leading-7 text-[#3b3f37]">{why}</p>
      {why === offer.detail ? null : <p className="mt-1 text-[0.95rem] leading-7 text-[#3b3f37]">{offer.detail}</p>}
      {offer.external ? (
        <a href={offer.href} target="_blank" rel={offer.rel ?? 'noopener'} onClick={track} className={look}>
          {offer.action}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : (
        <Link href={offer.href} onClick={track} className={look}>
          {offer.action}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
      {offer.disclosure ? <p className="mt-3 text-sm text-[#4e5149]">{offer.disclosure}</p> : null}
    </section>
  )
}

'use client'

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import { SESSION_OFFERS, formatSessionPrice, type SessionKey } from '@/lib/sessions/offers'
import { saveSessionContext } from '@/lib/sessions/context'
import { ADDS, WORKBOOKS, type WorkbookId } from '@/lib/resource-studio/offers'

const COPY: Record<SessionKey, { title: string; body: string; action: string }> = {
  mentorship: {
    title: 'Get this plan checked against your real situation',
    body: 'I read your background first. Then we spend 45 minutes on the gap that matters most, and you get the plan in writing.',
    action: 'See a finished example',
  },
  strategy: {
    title: 'Settle the hardest gap in 45 minutes',
    body: 'Send me one decision from this review. I read it before we talk, and you get my answer in writing.',
    action: 'See a finished example',
  },
}

const LOOK =
  'mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#171915] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#3b3f37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171915] focus-visible:ring-offset-2 focus-visible:ring-offset-[#e8e1d2] motion-reduce:transition-none'

/** The one offer at the end of a resource. While sessions are closed it points at the open contact page. */
export function NextStep({
  resource,
  session,
  open,
  context,
}: {
  resource: 'architecture-review' | 'career-navigator'
  session: SessionKey
  open: boolean
  context: () => string
}) {
  const offer = SESSION_OFFERS[session]
  const copy = COPY[session]
  const book: WorkbookId = session === 'strategy' ? 'decision' : 'career'
  return (
    <section className="rounded-3xl bg-[#e8e1d2] p-5 sm:p-6 print:hidden">
      <h3 className="text-sm font-semibold text-[#4e5149]">One next step</h3>
      <p className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.01em]">
        {open ? copy.title : 'Show me what you found'}
      </p>
      <p className="mt-2 max-w-[60ch] text-base leading-7 text-[#3b3f37]">
        {open ? copy.body : 'Tell me what you are working on and what you want to do next.'}
      </p>
      {open ? (
        <ul className="mt-4 space-y-2 text-base leading-7">
          {ADDS[resource].map((a) => (
            <li key={a} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2">
              <Check className="mt-1.5 h-4 w-4 text-[#0b6b4d]" aria-hidden />
              {a}
            </li>
          ))}
        </ul>
      ) : null}
      {open ? (
        <p className="mt-4 text-base font-medium">
          {offer.minutes} minutes, {formatSessionPrice(offer)}
        </p>
      ) : null}
      <Link
        href={open ? offer.path : '/connect'}
        onClick={() => {
          trackEvent('resource_offer_opened', { resource, offer: open ? session : 'connect' })
          if (open) saveSessionContext(session, resource, context())
        }}
        className={LOOK}
      >
        {open ? copy.action : 'Contact me'}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
      <p className="mt-5 border-t border-[#171915]/15 pt-4 text-base leading-7 text-[#3b3f37]">
        Rather do it yourself?{' '}
        <a
          href={WORKBOOKS[book].file}
          download
          onClick={() => trackEvent('workbook_downloaded', { workbook: book, from: resource })}
          className="font-medium underline decoration-2 underline-offset-4"
        >
          Download the {WORKBOOKS[book].name}
          <span className="sr-only"> (Excel file)</span>
        </a>
        . Free, no email.
      </p>
    </section>
  )
}

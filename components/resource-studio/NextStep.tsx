'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import { SESSION_OFFERS, formatSessionPrice, type SessionKey } from '@/lib/sessions/offers'
import { saveSessionContext } from '@/lib/sessions/context'

const COPY: Record<SessionKey, { title: string; body: string; action: string }> = {
  mentorship: {
    title: 'Go through this plan with Frank',
    body: 'He reads your background first, then you spend 45 minutes on the one decision that matters most. You get a written 30-day plan and one exercise he has run himself.',
    action: 'See what you receive',
  },
  strategy: {
    title: 'Work through the hardest gap with Frank',
    body: 'Bring one decision from this review. You leave with a recommended direction, the options you turned down and the next steps in writing.',
    action: 'See what you receive',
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
  resource: string
  session: SessionKey
  open: boolean
  context: () => string
}) {
  const offer = SESSION_OFFERS[session]
  const copy = COPY[session]
  return (
    <section className="rounded-3xl bg-[#e8e1d2] p-5 sm:p-6 print:hidden">
      <h3 className="text-sm font-semibold text-[#4e5149]">One next step</h3>
      <p className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.01em]">
        {open ? copy.title : 'Show Frank what you found'}
      </p>
      <p className="mt-2 max-w-[60ch] text-base leading-7 text-[#3b3f37]">
        {open ? copy.body : 'Tell him what you are working on and what you want to do next.'}
      </p>
      {open ? (
        <p className="mt-2 text-base font-medium">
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
        {open ? copy.action : 'Contact Frank'}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  )
}

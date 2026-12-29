'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import { SESSION_OFFERS, formatSessionPrice, type SessionKey } from '@/lib/sessions/offers'
import { saveSessionContext } from '@/lib/sessions/context'

const COPY: Record<SessionKey, { title: string; body: string; action: string }> = {
  mentorship: {
    title: 'Get this plan checked against your real situation',
    body: 'I read your background first. Then we spend 45 minutes on the gap that matters most, and you get a written 30-day plan with one exercise I have run myself.',
    action: 'See what you get back',
  },
  strategy: {
    title: 'Settle the hardest gap in 45 minutes',
    body: 'Send me one decision from this review. You get a recommended direction, the options you turned down and the next steps in writing.',
    action: 'See what you get back',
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
        {open ? copy.title : 'Show me what you found'}
      </p>
      <p className="mt-2 max-w-[60ch] text-base leading-7 text-[#3b3f37]">
        {open ? copy.body : 'Tell me what you are working on and what you want to do next.'}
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
        {open ? copy.action : 'Contact me'}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  )
}

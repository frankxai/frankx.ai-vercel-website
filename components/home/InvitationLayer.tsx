'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'

// Direction A of the homepage plan (Frank chose it on 22 December 2026): one
// section under the hero that answers "how do I work with Frank?" in three
// honest tiers. No prices, dates or venues until booking and payment are
// verified; each door opens a page that already exists.
const doors = [
  {
    id: 'equip',
    tier: 'Equip',
    title: 'Build it yourself.',
    body: 'Guides, kits and open-source systems you can run on your own, at your own pace.',
    cta: 'Browse the products',
    href: '/products',
  },
  {
    id: 'develop',
    tier: 'Develop',
    title: 'Learn by building.',
    body: 'Workshops and masterclasses for people and teams who want to make something real with AI.',
    cta: 'See the workshops',
    href: '/workshops',
  },
  {
    id: 'build-together',
    tier: 'Build together',
    title: 'Bring me the project you want to move forward.',
    body: 'A private session on one real workflow or decision. You leave with a clear next move.',
    cta: 'Request a private session',
    href: '/connect',
  },
] as const

export function InvitationLayer() {
  return (
    <section
      id="invitation"
      aria-labelledby="invitation-heading"
      className="relative scroll-mt-24 border-t border-white/5 py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-3xl">
          <h2
            id="invitation-heading"
            className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white md:text-6xl"
          >
            Live expansively.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/65 md:text-xl">
            Intelligence should widen what one person can attempt in a single life. Here are three
            ways to try that with me.
          </p>
        </div>

        <ul className="mt-14 grid gap-4 md:grid-cols-3 md:gap-6">
          {doors.map((door) => (
            <li key={door.id} className="min-w-0">
              <Link
                href={door.href}
                onClick={() => trackEvent('homepage_invitation_door_clicked', { door: door.id })}
                className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] md:p-8"
              >
                <span className="text-sm font-medium text-emerald-300/80">{door.tier}</span>
                <span className="mt-4 font-display text-2xl font-semibold leading-tight text-white md:text-[1.75rem]">
                  {door.title}
                </span>
                <span className="mt-4 flex-1 text-base leading-7 text-white/60">{door.body}</span>
                <span className="mt-8 inline-flex items-center gap-2 text-base font-medium text-white">
                  {door.cta}
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

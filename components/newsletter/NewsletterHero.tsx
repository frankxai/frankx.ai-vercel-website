'use client'

import { trackWaitlistJoin } from '@/lib/track'
import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import type { NewsletterStream } from '@/lib/newsletter'
import FrontierArchitectureDiagram from './FrontierArchitectureDiagram'

export default function NewsletterHero({
  streams,
}: {
  streams: NewsletterStream[]
}) {
  const [allEmail, setAllEmail] = useState('')
  const [allStatus, setAllStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle')

  const handleSubscribeAll = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!allEmail || !allEmail.includes('@')) return

    setAllStatus('loading')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: allEmail,
          listType: 'creation-chronicles',
          source: 'frontier-intelligence-hero',
        }),
      })
      if (res.ok) {
        trackWaitlistJoin(
          { product: 'creation-chronicles', source: 'frontier-intelligence-hero' },
          await res.clone().json().catch(() => null),
        )
        setAllStatus('success')
        setAllEmail('')
      } else {
        setAllStatus('error')
      }
    } catch {
      setAllStatus('error')
    }
  }

  return (
    <section className="relative border-b border-[#202020] pb-16 pt-28 sm:pt-36">
      {/* Subtle architectural perspective grid */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.22]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(to right, #181818 1px, transparent 1px), linear-gradient(to bottom, #181818 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="mx-auto max-w-4xl px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#909090]">
          Frontier Intelligence · By Frank Riemer
        </p>

        <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-[#ededed] sm:text-5xl lg:text-6xl">
          AI, freedom, and imagination for people building what comes next.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#a9a9a9] sm:text-lg">
          Every Friday: the frontier AI shifts worth acting on, one deep architecture or creative
          teardown from a live agent fleet, and one runnable skill or workflow ready for your stack.
        </p>

        {/* Primary email capture */}
        <div className="mx-auto mt-10 max-w-md">
          {allStatus === 'success' ? (
            <div className="flex items-center justify-center gap-2.5 rounded-lg border border-emerald-500/30 bg-[#0e0e0e] px-5 py-3.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-medium text-[#ededed]">
                You&apos;re in Frontier Intelligence. Friday&apos;s edition is headed to your inbox.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubscribeAll} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                value={allEmail}
                onChange={(e) => setAllEmail(e.target.value)}
                aria-label="Email address"
                placeholder="you@domain.com"
                disabled={allStatus === 'loading'}
                required
                className="min-w-0 flex-1 rounded-lg border border-[#343434] bg-[#0e0e0e] px-4 py-3 text-sm text-[#ededed] placeholder-[#606060] transition-colors focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={allStatus === 'loading'}
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#ededed] px-5 py-3 text-sm font-medium text-[#0a0a0b] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:opacity-50"
              >
                {allStatus === 'loading' ? 'Joining…' : 'Join free'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          )}
          {allStatus === 'error' && (
            <p className="mt-2 text-xs text-[#f34e3f]">
              Unable to save your address right now. Please try again in a moment.
            </p>
          )}
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#606060]">
            Weekly · Friday 11:00 CET · Free
          </p>
        </div>

        {/* Compact anchor navigation to deeper tracks */}
        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#202020] pt-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#606060]">
            Tracks:
          </span>
          {streams.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-xs font-medium text-[#a9a9a9] transition-colors hover:text-[#ededed]"
            >
              {s.name}
            </a>
          ))}
        </div>
      </div>

      <div className="px-6">
        <FrontierArchitectureDiagram />
      </div>
    </section>
  )
}

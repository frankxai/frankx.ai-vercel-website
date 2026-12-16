'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { trackWaitlistJoin } from '@/lib/track'
import type { NewsletterStream } from '@/lib/newsletter'

const ISSUE_BEATS = [
  {
    num: '01',
    name: 'The Horizon Cut',
    share: 'Frontier AI News',
    detail:
      'Three to five model, agent, and protocol shifts from the week—filtered down to what changes your stack, what to ignore, and what to ship.',
  },
  {
    num: '02',
    name: 'The Deep Idea',
    share: 'Vision & Architecture',
    detail:
      'One original system teardown, mental model, or creative studio experiment drawn directly from active production work.',
  },
  {
    num: '03',
    name: 'The Drop',
    share: 'Runnable Artifact',
    detail:
      'One installable agent skill, evaluated prompt pattern, or studio workflow ready to test in five minutes.',
  },
  {
    num: '04',
    name: 'Live Telemetry',
    share: 'Field Receipts',
    detail:
      'Real cost, latency, and quality receipts across multi-model runs—including what broke and how it was fixed.',
  },
]

const INTERACTIVE_INSTRUMENTS = [
  {
    code: 'INST-01',
    title: 'The Freedom Index',
    description:
      'Benchmark your personal AI leverage and operating autonomy in 90 seconds, then map your next system build.',
    cta: 'Run scorecard',
    href: '/operator-scorecard',
  },
  {
    code: 'INST-02',
    title: 'Frontier Prompt & Skill Library',
    description:
      'Inspect 104 structured prompt patterns and agent skills built for Claude Code, Codex, and multi-agent workflows.',
    cta: 'Browse patterns',
    href: '/prompts',
  },
  {
    code: 'INST-03',
    title: 'Live Stack Calculators & Canvas',
    description:
      'Interactive ROI estimators, strategy canvases, and architecture planners ready in your browser.',
    cta: 'Open tools',
    href: '/tools',
  },
]

function TrackRow({ stream }: { stream: NewsletterStream }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes('@')) return

    setStatus('loading')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          listType: stream.listType,
          editionAction: 'add',
          source: `newsletter-track-${stream.id}`,
        }),
      })
      if (res.status === 202 && (await res.clone().json()).confirmationRequired === true) {
        trackWaitlistJoin(
          { product: stream.listType, source: `newsletter-track-${stream.id}` },
          await res.clone().json().catch(() => null),
        )
        setStatus('success')
        setEmail('')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const isPro = 'premium' in stream && Boolean(stream.premium)

  return (
    <div
      id={stream.id}
      className="grid gap-6 py-8 md:grid-cols-[1.2fr_0.8fr] md:items-center md:gap-10"
    >
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-xl font-medium tracking-[-0.02em] text-[#ededed]">
            {stream.name}
          </h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#909090]">
            {stream.cadence}
          </span>
          {isPro && (
            <span className="border border-[#343434] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f34e3f]">
              Founding Pro
            </span>
          )}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#a9a9a9]">
          {stream.description}
        </p>
        <p className="mt-2 font-mono text-[11px] text-[#606060]">
          Audience: {stream.audience}
        </p>
      </div>

      <div>
        {status === 'success' ? (
          <div className="flex items-center gap-2 border border-emerald-500/30 bg-[#0e0e0e] px-4 py-3 text-sm text-[#ededed]">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Check your email to confirm {stream.name}.</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label={`Email for ${stream.name}`}
              placeholder="you@domain.com"
              disabled={status === 'loading'}
              required
              className="min-w-0 flex-1 rounded-md border border-[#343434] bg-[#0e0e0e] px-3.5 py-2.5 text-sm text-[#ededed] placeholder-[#606060] focus:border-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="shrink-0 rounded-md border border-[#343434] bg-[#161616] px-4 py-2.5 text-sm font-medium text-[#ededed] transition-colors hover:border-[#ededed] hover:bg-[#ededed] hover:text-[#0a0a0b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:opacity-50"
            >
              {status === 'loading' ? '…' : isPro ? 'Notify me' : 'Join'}
            </button>
          </form>
        )}
        {status === 'error' && (
          <p className="mt-1.5 text-xs text-[#f34e3f]">
            Could not subscribe right now. Please retry.
          </p>
        )}
      </div>
    </div>
  )
}

export default function StreamShowcase({
  streams,
}: {
  streams: NewsletterStream[]
}) {
  return (
    <>
      {/* 4-Beat Issue Architecture */}
      <section className="border-b border-[#202020] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#909090]">
                Inside every edition
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#ededed]">
                Four crisp beats. Built to ship from.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#a9a9a9]">
              Every Friday edition runs through the same tight structure so you can scan it in four minutes or build from it all weekend.
            </p>
          </div>

          <div className="divide-y divide-[#202020] border-y border-[#202020]">
            {ISSUE_BEATS.map((beat) => (
              <div
                key={beat.num}
                className="grid gap-4 py-6 md:grid-cols-[120px_220px_1fr] md:items-baseline"
              >
                <span className="font-mono text-xs text-[#f34e3f]">
                  {beat.num} · {beat.share}
                </span>
                <h3 className="text-lg font-medium text-[#ededed]">{beat.name}</h3>
                <p className="text-sm leading-relaxed text-[#a9a9a9]">{beat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Instruments (Modern Lead Magnets) */}
      <section className="border-b border-[#202020] bg-[#0e0e0e] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#909090]">
              Interactive instruments
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#ededed]">
              Start with live tools before Friday arrives.
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {INTERACTIVE_INSTRUMENTS.map((item) => (
              <div
                key={item.code}
                className="flex flex-col justify-between border-t border-[#343434] pt-6"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#f34e3f]">
                    {item.code}
                  </span>
                  <h3 className="mt-3 text-lg font-medium text-[#ededed]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#a9a9a9]">
                    {item.description}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] underline decoration-[#343434] underline-offset-8 transition-colors hover:decoration-[#ededed]"
                >
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Topic Tracks (preserving all stream anchors cleanly) */}
      <section className="border-b border-[#202020] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#909090]">
              All tracks
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#ededed]">
              Choose the flagship or add a specialized dispatch.
            </h2>
          </div>

          <div className="divide-y divide-[#202020] border-y border-[#202020]">
            {streams.map((stream) => (
              <TrackRow key={stream.id} stream={stream} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

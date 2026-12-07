'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Compass, Layers } from 'lucide-react'
import { AUDIENCE_TRACKS, type AudienceTrackId } from './storefront-data'

interface AudienceTrackSelectorProps {
  selectedTrack: AudienceTrackId | 'all'
  onSelectTrack: (track: AudienceTrackId | 'all') => void
}

export default function AudienceTrackSelector({
  selectedTrack,
  onSelectTrack,
}: AudienceTrackSelectorProps) {
  const activeTrack =
    selectedTrack === 'all'
      ? null
      : AUDIENCE_TRACKS.find((track) => track.id === selectedTrack) ?? null

  return (
    <section
      id="audience-tracks"
      aria-labelledby="audience-tracks-heading"
      className="mx-auto max-w-7xl px-6 py-14"
    >
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-emerald-300/85">
            Six audience tracks
          </p>
          <h2
            id="audience-tracks-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            Choose where you are building from
          </h2>
        </div>
        <p className="max-w-lg text-sm leading-relaxed text-white/60">
          Select your discipline to filter the flagship kits below or jump straight to your free starting guide and matching book.
        </p>
      </div>

      {/* Interactive Filter Strip */}
      <div
        role="group"
        aria-label="Filter storefront by audience track"
        className="mb-8 flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={selectedTrack === 'all'}
          onClick={() => onSelectTrack('all')}
          className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 motion-reduce:transition-none sm:text-sm ${
            selectedTrack === 'all'
              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
              : 'border-white/[0.1] bg-[#111216] text-white/70 hover:border-white/[0.22] hover:text-white'
          }`}
        >
          All tracks
        </button>

        {AUDIENCE_TRACKS.map((track) => {
          const isActive = selectedTrack === track.id
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectTrack(track.id)}
              className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 motion-reduce:transition-none sm:text-sm ${
                isActive
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/[0.1] bg-[#111216] text-white/70 hover:border-white/[0.22] hover:text-white'
              }`}
            >
              <span className="mr-1.5 font-mono text-[11px] text-white/40">
                {track.index}
              </span>
              {track.label}
            </button>
          )
        })}
      </div>

      {/* Focused Single-Track Detail Banner when filtered */}
      {activeTrack ? (
        <div className="mb-8 rounded-2xl border border-emerald-400/25 bg-[#12141a] p-6 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2.5 text-xs font-mono text-emerald-300">
                <span>Track {activeTrack.index}</span>
                <span aria-hidden="true">·</span>
                <span className="uppercase">{activeTrack.recommendedTier} path</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">
                {activeTrack.label}
              </h3>
              <p className="text-sm leading-relaxed text-white/70">
                {activeTrack.summary}
              </p>
              <p className="text-xs text-white/55">
                Outcome: {activeTrack.primaryOutcome}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={activeTrack.freeStartHref}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                <Compass aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
                <span>{activeTrack.freeStartLabel}</span>
              </Link>
              <Link
                href={`/books/${activeTrack.bookSlug}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e8dcc5]/25 bg-[#e8dcc5]/[0.06] px-4 py-2.5 text-xs font-medium text-[#e8dcc5] transition-colors hover:bg-[#e8dcc5]/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]/60"
              >
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Read {activeTrack.bookLabel}</span>
              </Link>
              <Link
                href={`/products/${activeTrack.kitSlug}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Inspect {activeTrack.kitLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* All 6 Tracks Directory Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {AUDIENCE_TRACKS.map((track) => {
          const isSelected = selectedTrack === track.id
          return (
            <article
              key={track.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-[border-color,background-color] duration-200 motion-reduce:transition-none ${
                isSelected
                  ? 'border-emerald-400/40 bg-[#14171e]'
                  : 'border-white/[0.08] bg-[#111216] hover:border-white/[0.16]'
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-white/45">
                    {track.index}
                  </span>
                  <span className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium capitalize text-white/65">
                    {track.recommendedTier} entry
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-white">
                  {track.label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {track.summary}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Free start</span>
                  <Link
                    href={track.freeStartHref}
                    className="font-medium text-emerald-300 hover:text-emerald-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded"
                  >
                    {track.freeStartLabel}
                  </Link>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Featured kit</span>
                  <Link
                    href={`/products/${track.kitSlug}`}
                    className="font-medium text-white/85 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded text-right"
                  >
                    {track.kitLabel}
                  </Link>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Paired book</span>
                  <Link
                    href={`/books/${track.bookSlug}`}
                    className="font-medium text-[#e8dcc5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8dcc5]/60 rounded text-right"
                  >
                    {track.bookLabel}
                  </Link>
                </div>
                <div className="pt-2">
                  <Link
                    href={track.hubHref}
                    className="inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-white/85 transition-colors hover:border-white/[0.2] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                  >
                    <span>{track.hubLabel}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-white/50" />
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

'use client'

import { useState } from 'react'
import { validateEmbedUrl } from './media-contracts'

export interface PartnerVideoFacadeProps {
  title: string
  publisher: string
  summary: string
  duration?: string
  embedUrl?: string
  sourceUrl?: string
  plateNumber?: string
  stillTitle?: string
  stillSubtitle?: string
}

/**
 * Privacy-enhanced partner video facade rendered in FrankX dark-editorial tokens.
 * Ships zero third-party iframe JavaScript until a person explicitly requests playback.
 * When `embedUrl` is omitted or fails the strict origin allowlist, renders an editorial
 * plate linked to the primary source URL instead of faking an embed.
 */
export function PartnerVideoFacade({
  title,
  publisher,
  summary,
  duration,
  embedUrl,
  sourceUrl,
  plateNumber = 'Plate 01',
  stillTitle,
  stillSubtitle,
}: PartnerVideoFacadeProps) {
  const safeEmbed = embedUrl ? validateEmbedUrl(embedUrl) : null
  const [playing, setPlaying] = useState(false)

  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-space)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-tertiary)]">
        <span>{plateNumber} · {publisher}</span>
        {duration ? <span>{duration}</span> : null}
      </div>

      {playing && safeEmbed ? (
        <div className="aspect-video w-full bg-[var(--bg-void)]">
          <iframe
            src={safeEmbed}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="relative flex aspect-video w-full flex-col justify-between bg-[var(--bg-elevated)] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--brand-emerald)]" aria-hidden="true" />
              {safeEmbed ? 'External stream loaded only on request' : 'External reference specification'}
            </span>
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[var(--brand-cyan)] underline decoration-[var(--border-default)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
              >
                Open source
              </a>
            ) : null}
          </div>

          <div className="my-auto max-w-xl py-4">
            <p className="text-2xl font-semibold leading-tight text-[var(--text-primary)] sm:text-3xl">
              {stillTitle ?? title}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {stillSubtitle ?? summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <span className="text-xs text-[var(--text-tertiary)]">{publisher}</span>
            {safeEmbed ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--brand-emerald)] px-4 py-2 text-sm font-medium text-[var(--bg-void)] transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[var(--brand-emerald)]"
              >
                Play demonstration →
              </button>
            ) : sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                Inspect reference →
              </a>
            ) : null}
          </div>
        </div>
      )}

      <figcaption className="border-t border-[var(--border-subtle)] px-4 py-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        <strong className="font-medium text-[var(--text-primary)]">{title}.</strong> {summary}
      </figcaption>
    </figure>
  )
}

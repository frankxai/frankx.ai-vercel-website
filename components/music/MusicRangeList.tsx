'use client'

import { Pause, Play } from 'lucide-react'

import { useMusicRuntime } from '@/components/music/MusicRuntime'

export type MusicRangeTrack = {
  sunoId: string
  title: string
  descriptor: string
  duration: string
  /** Owned same-origin export. Only needed when the track is not in the site player's catalog. */
  streamUrl?: string
  note?: string
}

/**
 * A short tracklist that plays on the page through the site-wide player.
 * Rows without a playable stream fall back to a Suno link, so nothing renders a dead Play button.
 */
export function MusicRangeList({ tracks, label }: { tracks: MusicRangeTrack[]; label: string }) {
  const music = useMusicRuntime()

  return (
    <ol aria-label={label} className="min-w-0 divide-y divide-white/[0.06] rounded-2xl border border-white/10 bg-[#0d0d0f]">
      {tracks.map((track, index) => {
        const playable = Boolean(track.streamUrl || music?.canPlay(track.sunoId))
        const isActive = music?.activeSunoId === track.sunoId
        const isPlaying = Boolean(isActive && (music?.playbackState === 'playing' || music?.playbackState === 'loading'))
        const failed = Boolean(isActive && music?.playbackState === 'error')

        const onPlay = () => {
          if (!music) return
          if (isActive) {
            music.toggle()
            return
          }
          music.selectSuno(track.sunoId, track.title, track.streamUrl ? { streamUrl: track.streamUrl } : undefined)
        }

        return (
          <li key={track.sunoId} className="flex items-center gap-4 px-4 py-3 sm:px-5 sm:py-4">
            <span aria-hidden="true" className="w-6 shrink-0 font-mono text-xs tabular-nums text-white/35">
              {String(index + 1).padStart(2, '0')}
            </span>

            {playable ? (
              <button
                type="button"
                onClick={onPlay}
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.title}`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${
                  isActive
                    ? 'border-emerald-300 bg-emerald-300 text-[#0a0a0b] hover:bg-emerald-200'
                    : 'border-white/15 text-white hover:border-emerald-300/60 hover:text-emerald-200'
                }`}
              >
                {isPlaying ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4" />}
              </button>
            ) : (
              <a
                href={`https://suno.com/song/${track.sunoId}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Listen to ${track.title} on Suno (opens in a new tab)`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                <Play aria-hidden="true" className="ml-0.5 h-4 w-4" />
              </a>
            )}

            <div className="min-w-0 flex-1">
              <p translate="no" className={`font-medium sm:truncate ${isActive ? 'text-emerald-200' : 'text-white'}`}>
                {track.title}
              </p>
              <p aria-live="polite" className="text-sm text-white/50 sm:truncate">
                {failed ? (
                  <>
                    This track did not load. Press play to retry, or{' '}
                    <a
                      href={`https://suno.com/song/${track.sunoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-200 underline underline-offset-2 hover:text-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
                    >
                      open it on Suno<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    .
                  </>
                ) : (
                  track.descriptor
                )}
              </p>
            </div>

            <div className="hidden shrink-0 text-right sm:block">
              {track.note ? <p className="text-xs text-emerald-300/80">{track.note}</p> : null}
              <p className="font-mono text-xs tabular-nums text-white/40">{track.duration}</p>
            </div>
            <span className="shrink-0 font-mono text-xs tabular-nums text-white/40 sm:hidden">{track.duration}</span>
          </li>
        )
      })}
    </ol>
  )
}

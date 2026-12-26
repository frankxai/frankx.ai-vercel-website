'use client'

import { Pause, Play } from 'lucide-react'
import { useMusicRuntime } from '@/components/music/MusicRuntime'
import type { StudioTrack } from './types'

export function ListenButton({ track, className }: { track: StudioTrack; className: string }) {
  const music = useMusicRuntime()
  const isCurrent = music?.activeSunoId === track.sunoId
  const isPlaying = isCurrent && (music?.playbackState === 'playing' || music?.playbackState === 'loading')
  const failed = isCurrent && music?.playbackState === 'error'

  const toggle = () => {
    if (!music) return
    if (isCurrent) music.toggle()
    else music.selectSuno(track.sunoId, track.title, { streamUrl: track.audioUrl })
  }

  return (
    <>
      <button type="button" onClick={toggle} className={className}>
        {isPlaying ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
        <span>{`${isPlaying ? 'Pause' : 'Play'} ${track.title}`}</span>
      </button>
      {failed ? (
        <p role="status" className="text-base text-[#f4c588]">
          It did not start here.{' '}
          <a href={track.sunoUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Listen on Suno
          </a>
        </p>
      ) : null}
    </>
  )
}

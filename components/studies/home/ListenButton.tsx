'use client'

import { Pause, Play } from 'lucide-react'
import { useMusicRuntime } from '@/components/music/MusicRuntime'
import { release } from './content'

type ListenButtonProps = {
  className?: string
  label?: string
  iconClassName?: string
}

export function ListenButton({ className = '', label, iconClassName = 'h-5 w-5' }: ListenButtonProps) {
  const music = useMusicRuntime()
  const isCurrent = music?.activeSunoId === release.sunoId
  const isPlaying = Boolean(
    isCurrent && (music?.playbackState === 'playing' || music?.playbackState === 'loading'),
  )

  const togglePlayback = () => {
    if (!music) return
    if (isCurrent) {
      music.toggle()
      return
    }
    music.selectSuno(release.sunoId, release.title, { streamUrl: release.audioUrl })
  }

  return (
    <button
      type="button"
      onClick={togglePlayback}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? `Pause ${release.title}` : `Play ${release.title}, ${release.duration}`}
      className={className}
    >
      {isPlaying ? (
        <Pause className={iconClassName} aria-hidden="true" />
      ) : (
        <Play className={iconClassName} aria-hidden="true" />
      )}
      <span>{label ?? (isPlaying ? 'Pause' : `Play ${release.title}`)}</span>
    </button>
  )
}

'use client'

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { bindMusicMediaSession, updateMusicMediaSessionState } from '@/lib/music-media-session'
import { SUNO_ID, dockClearance, formatClock, queueNeighbor, routeMusicSuggestion, safeMediaUrl, suggestTracks, type PlaybackTrack } from '@/lib/music-playback'
import './music-dock.css'

type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error'
interface MusicContextValue {
  selectSuno: (sunoId: string, title: string, options?: { streamUrl?: string }) => void
  canPlay: (sunoId: string) => boolean
  activeSunoId?: string
  playbackState: PlaybackState
  currentTime: number
  duration: number
  toggle: () => void
  seek: (seconds: number) => void
  open: () => void
  stop: () => void
}
const MusicContext = createContext<MusicContextValue | null>(null)
const AUTO_NEXT_KEY = 'frankx:music:auto-next'
const LAST_TRACK_KEY = 'frankx:music:last-track'

function readStored(key: string): string | null {
  try { return window.localStorage.getItem(key) } catch { return null }
}
function writeStored(key: string, value: string) {
  try { window.localStorage.setItem(key, value) } catch { /* storage blocked: preference lasts for this page only */ }
}

function trackInitials(title: string) {
  const letters = title.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]?.toUpperCase() ?? '')
  return letters.join('') || 'FX'
}

function ListeningMark({ title, playing, size }: { title: string; playing: boolean; size: 'bar' | 'stage' }) {
  const stage = size === 'stage'
  return (
    <span aria-hidden="true" className={stage ? 'relative grid h-40 w-40 place-items-center' : 'relative grid h-11 w-11 shrink-0 place-items-center'}>
      <span className={`fx-disc absolute inset-0 rounded-full ${playing ? 'fx-disc-spin' : ''}`} />
      <span className={`relative font-medium tracking-tight text-white ${stage ? 'font-display text-2xl' : 'font-sans text-[11px]'}`}>{trackInitials(title)}</span>
    </span>
  )
}

function ChipGlyph({ playing, progress }: { playing: boolean; progress: number }) {
  const radius = 16
  const circumference = 2 * Math.PI * radius
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="h-9 w-9">
      <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        stroke="#6ee7b7"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - progress)}
        transform="rotate(-90 20 20)"
      />
      {playing ? (
        <g fill="#6ee7b7">
          <rect x="14" y="16" width="2.2" height="8" rx="1" />
          <rect x="18.9" y="13" width="2.2" height="14" rx="1" />
          <rect x="23.8" y="17" width="2.2" height="6" rx="1" />
        </g>
      ) : (
        <path fill="#f4fff9" d="M17 13.5v13l10-6.5z" />
      )}
    </svg>
  )
}

function TransportIcon({ name }: { name: 'play' | 'pause' | 'next' | 'previous' }) {
  const paths = {
    play: 'M8 5.5v13l10.5-6.5z',
    pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
    next: 'M6 6l8.5 6L6 18zM16 6h2v12h-2z',
    previous: 'M18 6l-8.5 6L18 18zM6 6h2v12H6z',
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d={paths[name]} /></svg>
}
export const useMusicRuntime = () => useContext(MusicContext)

export function MusicLoadButton({ sunoId, title, className = '' }: { sunoId: string; title: string; className?: string }) {
  const music = useMusicRuntime()
  if (!SUNO_ID.test(sunoId)) return null
  const classes = `inline-flex min-h-11 items-center rounded-full border border-emerald-400/30 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-400/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 ${className}`
  return music?.canPlay(sunoId) ? (
    <button type="button" className={classes} onClick={() => music.selectSuno(sunoId, title)} aria-label={`Play ${title}`}>
      {music.activeSunoId === sunoId ? 'Open player' : 'Play here'}
    </button>
  ) : <a href={`https://suno.com/song/${sunoId}`} target="_blank" rel="noopener noreferrer" onClick={() => music?.stop()} className={classes} aria-label={`Listen to ${title} on Suno`}>Listen on Suno</a>
}

/** Full catalog (playable and Suno-only tracks) for search. Fetched on first search so it stays out of every page's HTML. */
const SEARCH_CATALOG_URL = '/api/music/catalog'
type SearchCatalogState = 'idle' | 'loading' | 'ready' | 'failed'

/**
 * One persistent native media element. Sources are assigned during the listener's click.
 * `catalog` holds the playable tracks only; search loads the full catalog on demand.
 */
export function MusicRuntime({ children, catalog }: { children: ReactNode; catalog: PlaybackTrack[] }) {
  const [active, setActive] = useState<PlaybackTrack | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [request, setRequest] = useState('')
  const [searched, setSearched] = useState(false)
  const [browseAll, setBrowseAll] = useState(false)
  const [state, setState] = useState<PlaybackState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [autoNext, setAutoNext] = useState(true)
  const [resumeId, setResumeId] = useState<string | null>(null)
  const [searchCatalog, setSearchCatalog] = useState<PlaybackTrack[] | null>(null)
  const [searchCatalogState, setSearchCatalogState] = useState<SearchCatalogState>('idle')
  const audioRef = useRef<HTMLAudioElement>(null)
  const disclosureRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const activeRef = useRef<PlaybackTrack | null>(null)
  const attemptRef = useRef(0)
  const restoreFocusOnCollapseRef = useRef(false)
  const focusSheetOnExpandRef = useRef(false)
  const minimizeRef = useRef<HTMLButtonElement>(null)
  const requestId = useId()
  const panelId = useId()
  const pathname = usePathname()
  const suggestion = routeMusicSuggestion(pathname)
  const isHome = pathname === '/'
  const onLibrary = pathname === '/library' || pathname.startsWith('/library/')
  const onBooks = pathname === '/books' || pathname.startsWith('/books/')
  const onBlueprints = pathname === '/blueprints'
  const onOrchestratorLab = pathname === '/orchestrator-lab'
  const onIntake = pathname === '/start' || pathname === '/architect' || pathname === '/work-with-me'
  // Reading surfaces keep the corner chip until the reader opens the player.
  // A wide bar covers the last shelf row at 375 and 1440.
  // /blueprints uses the same chip so the dock cannot cover a card price.
  // /orchestrator-lab has its own play control and a timeline in the same corner.
  // The intake pages ask for text, and at 375 the bar covered the first field or button.
  const collapsedChip = (isHome || onLibrary || onBooks || onBlueprints || onOrchestratorLab || onIntake) && !expanded
  const dockRef = useRef<HTMLElement>(null)
  const playable = catalog.filter(track => safeMediaUrl(track.streamUrl))
  const results = searched ? suggestTracks(searchCatalog ?? catalog, request) : browseAll ? playable : playable.slice(0, 6)
  const resumeTrack = playable.find(track => track.sunoId === resumeId) ?? playable[0]

  // Until the full catalog arrives (or if it fails), search covers the playable tracks.
  function loadSearchCatalog() {
    if (searchCatalogState === 'loading' || searchCatalogState === 'ready') return
    setSearchCatalogState('loading')
    fetch(SEARCH_CATALOG_URL)
      .then(response => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((tracks: unknown) => {
        if (!Array.isArray(tracks)) throw new Error('Unexpected catalog shape')
        setSearchCatalog(tracks as PlaybackTrack[])
        setSearchCatalogState('ready')
      })
      .catch(() => setSearchCatalogState('failed'))
  }
  function search(nextRequest?: string) {
    if (nextRequest !== undefined) setRequest(nextRequest)
    setSearched(true)
    loadSearchCatalog()
  }

  function collapse() {
    restoreFocusOnCollapseRef.current = true
    setExpanded(false)
  }
  function minimize() {
    collapse()
  }
  function clearSearch() {
    setRequest('')
    setSearched(false)
    searchRef.current?.focus()
  }

  const yieldOtherMedia = useCallback(() => {
    document.dispatchEvent(new Event('frankx:music-focus'))
    document.querySelectorAll('audio,video').forEach(node => {
      if (node !== audioRef.current && node instanceof HTMLMediaElement) node.pause()
    })
  }, [])
  const fail = useCallback((message: string) => {
    attemptRef.current += 1
    audioRef.current?.pause()
    setState('error')
    setError(message)
  }, [])
  const start = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !activeRef.current) return
    const attempt = ++attemptRef.current
    yieldOtherMedia()
    setError(null)
    setState('loading')
    // Do not await metadata or an effect: retain the originating user activation.
    void audio.play().catch(reason => {
      if (attempt !== attemptRef.current || reason?.name === 'AbortError') return
      fail(reason?.name === 'NotAllowedError' ? 'Your browser paused playback. Tap Play to try again.' : 'This track is unavailable right now. Try another track or listen on Suno.')
    })
  }, [fail, yieldOtherMedia])
  function select(track: PlaybackTrack, { expand = true }: { expand?: boolean } = {}) {
    const url = safeMediaUrl(track.streamUrl)
    const audio = audioRef.current
    if (!url || !audio) return
    if (expand) setExpanded(true)
    if (activeRef.current?.sunoId === track.sunoId) {
      if (audio.paused) start()
      return
    }
    attemptRef.current += 1
    audio.pause()
    activeRef.current = track
    setActive(track)
    setCurrentTime(0)
    setDuration(0)
    audio.src = url
    audio.load()
    writeStored(LAST_TRACK_KEY, track.sunoId)
    setResumeId(track.sunoId)
    start()
  }
  // The queue is the playable catalog; search only chooses where listening starts.
  function skip(step: 1 | -1, options?: { expand?: boolean }) {
    const audio = audioRef.current
    if (step === -1 && audio && audio.currentTime > 3) { seek(0); return }
    const target = queueNeighbor(playable, activeRef.current?.sunoId, step)
    if (target) select(target, options ?? { expand: false })
  }
  function toggleAutoNext() {
    setAutoNext(current => {
      writeStored(AUTO_NEXT_KEY, current ? 'off' : 'on')
      return !current
    })
  }
  function selectSuno(id: string, title: string, options?: { streamUrl?: string }) {
    if (!SUNO_ID.test(id)) return
    const fromCatalog = playable.find(item => item.sunoId === id)
    if (fromCatalog) {
      select(fromCatalog)
      return
    }
    const reviewed = safeMediaUrl(options?.streamUrl)
    if (!reviewed || !reviewed.includes(id)) return
    select({
      id,
      sunoId: id,
      title,
      genre: [],
      mood: [],
      streamUrl: reviewed,
    })
  }
  const stop = useCallback(() => {
    attemptRef.current += 1
    activeRef.current = null
    audioRef.current?.pause()
    audioRef.current?.removeAttribute('src')
    audioRef.current?.load()
    setActive(null)
    setState('idle')
    setError(null)
    setCurrentTime(0)
    setDuration(0)
  }, [])
  function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (!activeRef.current) {
      if (resumeTrack) select(resumeTrack, { expand: false })
      return
    }
    if (!audio.paused) { attemptRef.current += 1; audio.pause(); setState('paused') }
    else start()
  }
  function seek(seconds: number) {
    const audio = audioRef.current
    if (!audio || !activeRef.current || !Number.isFinite(seconds)) return
    const next = Math.max(0, seconds)
    audio.currentTime = next
    setCurrentTime(next)
  }

  useEffect(() => {
    setAutoNext(readStored(AUTO_NEXT_KEY) !== 'off')
    setResumeId(readStored(LAST_TRACK_KEY))
  }, [])

  useEffect(() => {
    const onOtherPlay = (event: Event) => {
      if (event.target instanceof HTMLMediaElement && event.target !== audioRef.current) {
        attemptRef.current += 1
        audioRef.current?.pause()
        if (activeRef.current) setState('paused')
        document.dispatchEvent(new Event('frankx:music-focus'))
      }
    }
    document.addEventListener('play', onOtherPlay, true)
    return () => document.removeEventListener('play', onOtherPlay, true)
  }, [])

  useEffect(() => {
    if (state !== 'loading') return
    const timeout = window.setTimeout(() => fail('Playback is taking too long. Try another track or listen on Suno.'), 15000)
    return () => window.clearTimeout(timeout)
  }, [state, active?.sunoId, fail])

  const skipRef = useRef(skip)
  useEffect(() => { skipRef.current = skip })
  useEffect(() => {
    if (!active) return
    return bindMusicMediaSession(active, { play: start, pause: () => audioRef.current?.pause(), stop, nexttrack: () => skipRef.current(1), previoustrack: () => skipRef.current(-1) })
  }, [active, start, stop])

  useEffect(() => {
    updateMusicMediaSessionState(!active ? 'none' : state === 'playing' ? 'playing' : 'paused')
  }, [active, state])

  // Restore keyboard and control focus when the dock collapses. On / and /library,
  // the expanded dock unmounts and renders the collapsed chip, so focusing disclosureRef
  // must happen after the chip mounts to avoid falling back to document.body.
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    if (!expanded && restoreFocusOnCollapseRef.current) {
      restoreFocusOnCollapseRef.current = false
      disclosureRef.current?.focus()
    }
  }, [expanded])

  // When an active track expands on wide-bar routes, the disclosure row is hidden.
  // Move focus to the visible Minimize control so keyboard users keep focus inside
  // the aside (Escape still reaches its key handler) instead of falling to document.
  useLayoutEffect(() => {
    if (!expanded) { focusSheetOnExpandRef.current = false; return }
    if (!focusSheetOnExpandRef.current) return
    focusSheetOnExpandRef.current = false
    if (active && document.activeElement === disclosureRef.current) minimizeRef.current?.focus()
  }, [expanded, active])

  // Publish measured dock clearance (chrome height + bottom offset + safe-area).
  // Home collapsed: bottom-right chip; full-width emerald CTA must stop short via
  // --music-chip-reserve (qa-overlay-clearance.css) — chip alone cannot clear w-full.
  // A wide dock publishes --music-dock-height for the end spacer.
  // The corner chip publishes --music-chip-reserve. Focus stays above either one.
  useLayoutEffect(() => {
    const el = dockRef.current
    if (!el || typeof window === 'undefined') return
    const publish = () => {
      // A hidden dock (display:none) measures as an all-zero rect; it needs no clearance.
      const clearance = dockClearance(el.getBoundingClientRect(), window.innerHeight)
      document.documentElement.style.setProperty('--music-dock-height', `${clearance}px`)
      document.documentElement.style.scrollPaddingBottom = `${clearance}px`
      if (collapsedChip) {
        document.documentElement.style.setProperty('--music-chip-reserve', '4.75rem')
      } else {
        document.documentElement.style.removeProperty('--music-chip-reserve')
      }
    }
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    window.addEventListener('resize', publish)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', publish)
      document.documentElement.style.removeProperty('--music-dock-height')
      document.documentElement.style.removeProperty('--music-chip-reserve')
      document.documentElement.style.scrollPaddingBottom = ''
    }
  }, [expanded, isHome, collapsedChip, active, state])

  const subtitle = state === 'error' ? 'Playback unavailable' : state === 'loading' ? 'Loading audio…' : state === 'playing' ? 'Playing' : 'Paused'
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0
  const playingNow = state === 'playing' || state === 'loading'
  const markTitle = active?.title || resumeTrack?.title || 'FrankX'
  return (
    <MusicContext.Provider value={{
      selectSuno,
      canPlay: id => playable.some(track => track.sunoId === id),
      activeSunoId: active?.sunoId,
      playbackState: state,
      currentTime,
      duration,
      toggle,
      seek,
      open: () => setExpanded(true),
      stop,
    }}>
      {children}
      <div
        aria-hidden="true"
        className={collapsedChip ? 'h-20' : undefined}
        style={collapsedChip ? undefined : { height: 'var(--music-dock-height, calc(6rem + env(safe-area-inset-bottom, 0px)))' }}
      />
      <aside
        ref={dockRef}
        aria-label="Music player"
        onKeyDown={event => { if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); minimize() } }}
        className={
          collapsedChip
            ? 'fixed bottom-3 right-3 z-50 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[#0a0a0b]/90 text-white shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl'
            : 'fx-player-sheet fixed inset-x-2 bottom-2 z-50 mx-auto max-w-xl overflow-hidden rounded-[1.75rem] border border-white/10 text-white shadow-[0_28px_80px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/10 backdrop-blur-2xl sm:inset-x-auto sm:right-4 sm:w-[min(34rem,calc(100vw-2rem))]'
        }
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        {collapsedChip ? (
          <button
            ref={disclosureRef}
            type="button"
            onClick={() => setExpanded(true)}
            aria-controls={panelId}
            aria-expanded={expanded}
            aria-label={active?.title || 'Music by FrankX'}
            className="flex h-12 w-12 items-center justify-center rounded-full text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
          >
            <ChipGlyph playing={playingNow} progress={active ? progress : 0} />
            <span className="sr-only" aria-live="polite">{active ? subtitle : 'Choose a soundtrack'}</span>
          </button>
        ) : (
        <div className="relative">
        {active && !expanded && (
          <span aria-hidden="true" className="absolute inset-x-4 top-0 h-px bg-white/10">
            <span className="block h-full origin-left bg-emerald-300" style={{ transform: `scaleX(${progress})` }} />
          </span>
        )}
        <div className={`flex min-h-16 items-center gap-2 px-3 py-2 ${expanded && active ? 'hidden' : ''}`}>
          <ListeningMark title={markTitle} playing={state === 'playing'} size="bar" />
          <button
            ref={disclosureRef}
            type="button"
            onClick={() => {
              if (expanded) {
                collapse()
              } else {
                focusSheetOnExpandRef.current = true
                setExpanded(true)
              }
            }}
            aria-controls={panelId}
            aria-expanded={expanded}
            className="min-h-11 min-w-0 flex-1 rounded-lg px-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
          >
            <span className="block truncate font-sans text-sm font-medium tracking-tight">{active?.title || (resumeId && resumeTrack?.title) || 'Music by FrankX'}</span>
            <span className="block truncate text-xs text-white/65" aria-live="polite">{active ? subtitle : resumeId && resumeTrack ? 'Pick up where you left off' : `Choose a soundtrack · ${playable.length} tracks`}</span>
          </button>
          {!(expanded && active) && active && <button type="button" onClick={() => skip(-1)} aria-label="Previous track" className="hidden min-h-11 min-w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 sm:flex"><TransportIcon name="previous" /></button>}
          {!(expanded && active) && (active || resumeTrack) && <button type="button" onClick={toggle} aria-label={playingNow ? 'Pause music' : active ? 'Play music' : `Play ${resumeTrack?.title}`} className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-300 text-[#0a0a0b] shadow-[0_8px_24px_rgba(110,231,183,0.28)] transition-transform hover:bg-emerald-200 active:scale-95 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"><TransportIcon name={playingNow ? 'pause' : 'play'} /></button>}
          {!(expanded && active) && active && <button type="button" onClick={() => skip(1)} aria-label="Next track" className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"><TransportIcon name="next" /></button>}
        </div>
        </div>
        )}
        <div id={panelId} hidden={!expanded} className="max-h-[min(40rem,78dvh)] overflow-y-auto overscroll-contain border-t border-white/10 px-4 pb-4">
          {/* Always mounted; no src exists before a verified track is selected. The visible controls below drive it. */}
          <audio ref={audioRef} preload="none" hidden
            onPlay={() => { if (activeRef.current) { yieldOtherMedia(); setState('loading') } }}
            onPlaying={() => { if (activeRef.current) { setState('playing'); setError(null) } }}
            onWaiting={() => { if (activeRef.current && !audioRef.current?.paused) setState('loading') }}
            onPause={() => { if (activeRef.current && audioRef.current?.paused) setState(current => current === 'error' ? current : 'paused') }}
            onEnded={() => { if (!activeRef.current) return; setState('paused'); setCurrentTime(0); if (autoNext && playable.length > 1) skip(1, { expand: false }) }}
            onTimeUpdate={() => { if (audioRef.current) setCurrentTime(audioRef.current.currentTime) }}
            onLoadedMetadata={() => { if (audioRef.current && Number.isFinite(audioRef.current.duration)) setDuration(audioRef.current.duration) }}
            onDurationChange={() => { if (audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) setDuration(audioRef.current.duration) }}
            onError={() => { if (activeRef.current && audioRef.current?.getAttribute('src')) fail('This track is unavailable right now. Try another track or listen on Suno.') }} />
          <button ref={minimizeRef} type="button" onClick={minimize} aria-label="Minimize player" className="mx-auto flex h-11 w-full items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300">
            <span aria-hidden="true" className="h-1 w-9 rounded-full bg-white/35" />
          </button>
          {active && (
            <div className="mb-5">
              <div className="flex flex-col items-center px-2 pb-2 text-center">
                <ListeningMark title={active.title} playing={state === 'playing'} size="stage" />
                <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-200/80">Now playing</p>
                <p className="mt-1 max-w-full text-balance font-display text-2xl font-medium leading-tight tracking-tight">{active.title}</p>
                <p className="mt-1 text-sm text-white/65" aria-live="polite">{subtitle}</p>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.round(duration))}
                step={1}
                value={Math.min(Math.round(currentTime), Math.max(1, Math.round(duration)))}
                onChange={event => seek(Number(event.target.value))}
                disabled={!duration}
                aria-label={`Seek in ${active.title}`}
                aria-valuetext={`${formatClock(currentTime)} of ${formatClock(duration)}`}
                className="fx-scrub"
                style={{ ['--fx-progress' as string]: `${Math.round(progress * 100)}%` }}
              />
              <div className="flex justify-between px-0.5 font-sans text-xs tabular-nums text-white/65">
                <span>{formatClock(currentTime)}</span>
                <span>{duration ? formatClock(duration) : '–:––'}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-6">
                <button type="button" onClick={() => skip(-1)} aria-label="Previous track" className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"><TransportIcon name="previous" /></button>
                <button type="button" onClick={toggle} aria-label={playingNow ? 'Pause music' : 'Play music'} className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0a0a0b] shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition-transform hover:bg-emerald-100 active:scale-95 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"><TransportIcon name={playingNow ? 'pause' : 'play'} /></button>
                <button type="button" onClick={() => skip(1)} aria-label="Next track" className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"><TransportIcon name="next" /></button>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" role="switch" aria-checked={autoNext} onClick={toggleAutoNext} className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300">
                  <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 overflow-hidden rounded-full transition-colors motion-reduce:transition-none ${autoNext ? 'bg-emerald-300' : 'bg-white/20'}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#0a0a0b] motion-reduce:transition-none ${autoNext ? 'left-4' : 'left-0.5'}`} />
                  </span>
                  <span>Autoplay next</span>
                </button>
                <button type="button" onClick={stop} className="min-h-11 rounded-full px-3 text-sm text-white/80 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300" aria-label="Stop music">Stop</button>
                <a href={`https://suno.com/song/${active.sunoId}`} target="_blank" rel="noopener noreferrer" onClick={stop} className="ml-auto inline-flex min-h-11 items-center text-sm text-emerald-200 underline-offset-4 hover:underline">Listen on Suno</a>
              </div>
            </div>
          )}
          {error && <p role="status" className="mb-3 text-sm text-amber-200">{error}</p>}
          {suggestion && <button type="button" className="mb-3 min-h-11 rounded-full border border-white/20 px-3 text-sm" onClick={() => search(suggestion)}>Suggest {suggestion}</button>}
          <form onSubmit={event => { event.preventDefault(); search() }}>
            <label htmlFor={requestId} className="mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/55">Find a soundtrack</label>
            <div className="flex gap-2">
              <input ref={searchRef} id={requestId} value={request} onChange={event => setRequest(event.target.value)} onFocus={loadSearchCatalog} placeholder="Piano, Arcanea, tech house…" className="min-h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.06] px-4 text-base text-white placeholder:text-white/40 focus-visible:outline focus-visible:outline-emerald-300" />
              <button type="submit" className="min-h-11 rounded-full bg-white px-4 text-sm font-medium text-[#0a0a0b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">Find</button>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full border border-white/20 px-3 text-sm focus-visible:outline focus-visible:outline-emerald-300" onClick={() => { setBrowseAll(searched || !browseAll); setSearched(false); setRequest('') }}>{browseAll && !searched ? 'Show a short list' : `Browse ${playable.length} tracks`}</button>
            {searched && <button type="button" onClick={clearSearch} className="min-h-11 rounded-full px-3 text-sm text-white/80 focus-visible:outline focus-visible:outline-emerald-300">Clear search</button>}
          </div>
          <p className="mt-4 text-xs text-white/65">{searched ? 'Matching tracks' : browseAll ? `${playable.length} tracks to play here` : 'Play here'}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {results.map(track => <li key={track.sunoId}>
              {track.streamUrl ? <button type="button" onClick={() => select(track)} className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left focus-visible:outline focus-visible:outline-emerald-300 ${active?.sunoId === track.sunoId ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'}`} aria-label={`Play ${track.title}`} aria-current={active?.sunoId === track.sunoId ? 'true' : undefined}>
                <span className="min-w-0 text-sm"><span className="line-clamp-2">{track.title}</span>{active?.sunoId === track.sunoId && <span className="mt-0.5 block text-xs text-emerald-200">Current track</span>}</span><span className="shrink-0 font-sans text-xs tabular-nums text-white/65">{track.duration}</span>
              </button> : <a href={`https://suno.com/song/${track.sunoId}`} target="_blank" rel="noopener noreferrer" onClick={stop} className="flex min-h-12 items-center justify-between gap-3 rounded-2xl px-3 py-3 text-sm text-white/80 hover:bg-white/[0.04]">
                <span className="min-w-0">{track.title}</span><span className="shrink-0 text-xs text-emerald-200">On Suno ↗</span>
              </a>}
            </li>)}
          </ul>
          {searched && !results.length && searchCatalogState !== 'loading' && <p role="status" className="mt-3 text-sm text-white/80">No catalog match yet. Try a title or genre.</p>}
        </div>
      </aside>
    </MusicContext.Provider>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'

export type OrbitalTier = 'full' | 'lite' | 'static'

export interface OrbitalPreset {
  id: string
  label: string
  hz: string
  rings: number
  speed: number
  color: string
}

const DEFAULT_PRESETS: readonly OrbitalPreset[] = [
  { id: 'foundation', label: 'Foundation', hz: '396 Hz', rings: 4, speed: 0.45, color: '#10b981' },
  { id: 'signal', label: 'Signal', hz: '528 Hz', rings: 6, speed: 0.72, color: '#06b6d4' },
  { id: 'source', label: 'Source', hz: '963 Hz', rings: 8, speed: 1.0, color: '#f59e0b' },
]

export interface ProceduralOrbitalHeroProps {
  title?: string
  presets?: readonly OrbitalPreset[]
  forceReducedMotion?: boolean
}

function resolveOrbitalTier(forceReducedMotion: boolean): OrbitalTier {
  if (typeof window === 'undefined' || forceReducedMotion) return 'static'
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'static'
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  if (nav.connection?.saveData) return 'static'
  if ((nav.hardwareConcurrency ?? 4) <= 2 || (nav.deviceMemory ?? 4) <= 2) return 'lite'
  return 'full'
}

/**
 * Zero-asset procedural harmonic ring canvas with automatic full/lite/static
 * tier degradation, 24ms frame-budget governor, offscreen IntersectionObserver
 * pause, visibilitychange pause, and complete resting frame under reduced motion.
 * License: MIT.
 */
export function ProceduralOrbitalHero({
  title = 'Harmonic gate field',
  presets = DEFAULT_PRESETS,
  forceReducedMotion = false,
}: ProceduralOrbitalHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const phaseRef = useRef(0.6)
  const [presetIdx, setPresetIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tier, setTier] = useState<OrbitalTier>('static')
  const activePreset = presets[presetIdx] ?? presets[0]!

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const sync = () => setTier(resolveOrbitalTier(forceReducedMotion))
    sync()
    mq?.addEventListener('change', sync)
    return () => mq?.removeEventListener('change', sync)
  }, [forceReducedMotion])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let visible = true
    let tabActive = !document.hidden
    let overruns = 0
    let samples = 0
    let lastTs = performance.now()

    const renderFrame = (t: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === 0 || h === 0) return
      const dpr = tier === 'full' ? Math.min(window.devicePixelRatio || 1, 2) : 1
      const targetW = Math.floor(w * dpr)
      const targetH = Math.floor(h * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const cx = w * 0.5 + pointerRef.current.x * 16
      const cy = h * 0.5 + pointerRef.current.y * 12
      const baseRadius = Math.min(w, h) * 0.42

      // Quiet central vignette
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseRadius * 1.4)
      bg.addColorStop(0, `${activePreset.color}2e`)
      bg.addColorStop(1, 'transparent')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // Concentric harmonic orbital ellipses
      const count = tier === 'lite' ? Math.min(activePreset.rings, 4) : activePreset.rings
      for (let i = 0; i < count; i += 1) {
        const ratio = (i + 1) / count
        const rx = baseRadius * (0.28 + ratio * 0.72)
        const ry = rx * (0.42 + 0.16 * Math.sin(t * activePreset.speed + i * 0.8))
        const angle = t * activePreset.speed * 0.25 * (i % 2 === 0 ? 1 : -1) + i * 0.38

        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, Math.max(8, ry), 0, 0, Math.PI * 2)
        ctx.strokeStyle = activePreset.color
        ctx.globalAlpha = 0.18 + ratio * 0.52
        ctx.lineWidth = i === count - 1 ? 1.5 : 1
        ctx.stroke()

        // Orbital node
        const nodeTheta = t * activePreset.speed * (0.7 + i * 0.15) + i * 1.3
        const nx = Math.cos(nodeTheta) * rx
        const ny = Math.sin(nodeTheta) * Math.max(8, ry)
        ctx.beginPath()
        ctx.arc(nx, ny, i % 2 === 0 ? 2.6 : 1.9, 0, Math.PI * 2)
        ctx.fillStyle = '#f4f4f5'
        ctx.globalAlpha = 0.78
        ctx.fill()
        ctx.restore()
      }

      // Core aperture
      ctx.beginPath()
      ctx.arc(cx, cy, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#f4f4f5'
      ctx.globalAlpha = 0.9
      ctx.fill()
    }

    // Always paint one complete resting frame immediately (supports static/reduced-motion)
    renderFrame(phaseRef.current)

    const handleResize = () => {
      if (tier === 'static' || paused || !rafId) {
        renderFrame(phaseRef.current)
      }
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null
    if (ro) {
      ro.observe(canvas)
    } else {
      window.addEventListener('resize', handleResize)
    }
    const disconnectResize = () => {
      if (ro) ro.disconnect()
      else window.removeEventListener('resize', handleResize)
    }

    if (tier === 'static' || paused) {
      return disconnectResize
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        if (visible && tabActive && !rafId) {
          lastTs = performance.now()
          rafId = requestAnimationFrame(loop)
        }
      },
      { threshold: 0.05 },
    )
    io.observe(container)

    const onVis = () => {
      tabActive = !document.hidden
      if (visible && tabActive && !rafId) {
        lastTs = performance.now()
        rafId = requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', onVis)

    const loop = (now: number) => {
      rafId = 0
      if (!visible || !tabActive) return
      const dt = now - lastTs
      lastTs = now
      phaseRef.current += Math.min(dt, 48) * 0.001

      if (tier === 'full') {
        samples += 1
        if (dt > 24) overruns += 1
        if (samples >= 60) {
          if (overruns / samples > 0.35) {
            setTier('lite')
            return
          }
          samples = 0
          overruns = 0
        }
      }

      renderFrame(phaseRef.current)
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      disconnectResize()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [activePreset, paused, tier])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tier === 'static' || !containerRef.current) return
    if (e.pointerType !== 'mouse') return
    const rect = containerRef.current.getBoundingClientRect()
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    }
  }

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      aria-label={title}
      className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0c10] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-zinc-400">{title}</p>
          <p className="mt-0.5 font-mono text-sm text-zinc-100">
            {activePreset.label} · {activePreset.hz}
          </p>
        </div>

        <span
          role="status"
          aria-live="polite"
          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-300"
        >
          Tier: {tier} · {paused || tier === 'static' ? 'static frame' : 'live'}
        </span>
      </div>

      {/* Reserved aspect-ratio box guarantees CLS = 0 */}
      <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a0a0b]">
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Harmonic presets">
          {presets.map((preset, idx) => {
            const selected = idx === presetIdx
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setPresetIdx(idx)}
                className={`min-h-[44px] rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  selected
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]'
                }`}
              >
                {preset.label} ({preset.hz})
              </button>
            )
          })}
        </div>

        {tier !== 'static' ? (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="min-h-[44px] rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-medium text-zinc-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
        ) : null}
      </div>
    </section>
  )
}

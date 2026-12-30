'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export type AdaptiveTier = 'full' | 'lite' | 'static'

export interface LiquidGlassStageProps {
  children: ReactNode
  intensity?: number
  tints?: [string, string, string]
  className?: string
  forceReducedMotion?: boolean
  showTierReadout?: boolean
}

function detectInitialTier(forceReducedMotion: boolean): AdaptiveTier {
  if (typeof window === 'undefined' || forceReducedMotion) return 'static'
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'static'
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  if (nav.connection?.saveData) return 'static'
  const cores = nav.hardwareConcurrency ?? 4
  const mem = nav.deviceMemory ?? 4
  if (cores <= 2 || mem <= 2) return 'lite'
  try {
    const probe = document.createElement('canvas')
    if (!probe.getContext('webgl2')) return 'lite'
  } catch {
    return 'lite'
  }
  return 'full'
}

/**
 * Adaptive liquid-glass surface inheriting host palette tokens and exposing
 * the starlight-liquid full/lite/static degradation tiers with zero layout shift,
 * IntersectionObserver offscreen pause, and prefers-reduced-motion static parity.
 * License: MIT.
 */
export function LiquidGlassStage({
  children,
  intensity = 0.55,
  tints = ['#10b981', '#06b6d4', '#0f766e'],
  className = '',
  forceReducedMotion = false,
  showTierReadout = true,
}: LiquidGlassStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tier, setTier] = useState<AdaptiveTier>('static')

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const refresh = () => setTier(detectInitialTier(forceReducedMotion))
    refresh()
    mq?.addEventListener('change', refresh)
    return () => mq?.removeEventListener('change', refresh)
  }, [forceReducedMotion])

  useEffect(() => {
    if (tier !== 'full') return
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setTier('lite')
      return
    }

    let rafId = 0
    let visible = true
    let active = !document.hidden
    let overruns = 0
    let samples = 0
    let lastTs = performance.now()
    let time = 0

    const resize = () => {
      const rect = stage.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(stage)

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        if (visible && active && !rafId) {
          lastTs = performance.now()
          rafId = requestAnimationFrame(draw)
        }
      },
      { threshold: 0.05 },
    )
    io.observe(stage)

    const onVis = () => {
      active = !document.hidden
      if (visible && active && !rafId) {
        lastTs = performance.now()
        rafId = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVis)

    const draw = (now: number) => {
      rafId = 0
      if (!visible || !active) return
      const dt = now - lastTs
      lastTs = now
      time += Math.min(dt, 50) * 0.0005

      // Frame-budget governor: step down cleanly when sustained frame cost exceeds 24ms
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

      const w = stage.clientWidth
      const h = stage.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = Math.max(0.15, Math.min(0.85, intensity))

      const orbs = [
        { x: 0.25 + Math.sin(time * 1.1) * 0.08, y: 0.32 + Math.cos(time * 0.8) * 0.1, r: 0.42, color: tints[0] },
        { x: 0.72 + Math.cos(time * 0.9) * 0.09, y: 0.48 + Math.sin(time * 1.2) * 0.09, r: 0.38, color: tints[1] },
        { x: 0.5 + Math.sin(time * 0.6) * 0.07, y: 0.76 + Math.cos(time * 0.7) * 0.08, r: 0.34, color: tints[2] },
      ]
      for (const orb of orbs) {
        const cx = orb.x * w
        const cy = orb.y * h
        const radius = orb.r * Math.max(w, h)
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
        g.addColorStop(0, orb.color)
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [tier, intensity, tints])

  return (
    <div
      ref={stageRef}
      data-liquid-tier={tier}
      className={`relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0e12] ${className}`}
    >
      {tier === 'full' ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background: `radial-gradient(60% 70% at 22% 28%, ${tints[0]}55 0%, transparent 70%), radial-gradient(55% 65% at 78% 62%, ${tints[1]}44 0%, transparent 72%)`,
          }}
        />
      )}

      {showTierReadout ? (
        <div className="relative z-10 flex justify-end px-5 pt-4">
          <span
            role="status"
            aria-live="polite"
            className="rounded-full border border-white/10 bg-[#0a0a0b]/80 px-3 py-1 font-mono text-xs text-zinc-300"
          >
            Render tier: {tier}
          </span>
        </div>
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  )
}

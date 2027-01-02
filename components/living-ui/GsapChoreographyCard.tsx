'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'

gsap.registerPlugin(useGSAP)

export interface GsapChoreographyCardProps {
  title: string
  category: string
  summary: string
  metricLabel: string
  metricValue: string
  detail: string
  href?: string
  accent?: 'emerald' | 'cyan' | 'amber'
  forceReducedMotion?: boolean
}

const ACCENT_MAP = {
  emerald: {
    ring: 'focus-visible:ring-emerald-400',
    border: 'border-emerald-500/25',
    badge: 'text-emerald-300 bg-emerald-500/10',
    sheen: 'rgba(16, 185, 129, 0.14)',
  },
  cyan: {
    ring: 'focus-visible:ring-cyan-400',
    border: 'border-cyan-500/25',
    badge: 'text-cyan-300 bg-cyan-500/10',
    sheen: 'rgba(6, 182, 212, 0.14)',
  },
  amber: {
    ring: 'focus-visible:ring-amber-400',
    border: 'border-amber-500/25',
    badge: 'text-amber-300 bg-amber-500/10',
    sheen: 'rgba(245, 158, 11, 0.14)',
  },
} as const

/**
 * GSAP choreography card using compositor-only transforms, interrupt-safe
 * gsap.context() cleanup, fine-pointer sheen tracking, keyboard expansion,
 * and immediate prefers-reduced-motion parity.
 * License: MIT wrapper over GSAP No-Charge Standard License.
 */
export function GsapChoreographyCard({
  title,
  category,
  summary,
  metricLabel,
  metricValue,
  detail,
  href,
  accent = 'emerald',
  forceReducedMotion = false,
}: GsapChoreographyCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [prefersReduced, setPrefersReduced] = useState(false)
  const [finePointer, setFinePointer] = useState(false)
  const tokens = ACCENT_MAP[accent]

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => {
      setPrefersReduced(reduceMq.matches)
      setFinePointer(pointerMq.matches)
    }
    sync()
    reduceMq.addEventListener('change', sync)
    pointerMq.addEventListener('change', sync)
    return () => {
      reduceMq.removeEventListener('change', sync)
      pointerMq.removeEventListener('change', sync)
    }
  }, [])

  const reduced = forceReducedMotion || prefersReduced

  const { contextSafe } = useGSAP(
    () => {
      if (reduced && cardRef.current) {
        gsap.killTweensOf(cardRef.current)
        gsap.set(cardRef.current, { rotateX: 0, rotateY: 0 })
        if (sheenRef.current) {
          sheenRef.current.style.opacity = '0'
        }
      }
    },
    { scope: cardRef, dependencies: [reduced], revertOnUpdate: true },
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduced || !finePointer || !cardRef.current || !sheenRef.current) return
      const rect = cardRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const rx = ((y / rect.height) - 0.5) * -4
      const ry = ((x / rect.width) - 0.5) * 4
      const runTilt = contextSafe(() => {
        if (!cardRef.current) return
        gsap.to(cardRef.current, {
          rotateX: rx,
          rotateY: ry,
          transformPerspective: 900,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      })
      runTilt()
      sheenRef.current.style.opacity = '1'
      sheenRef.current.style.transform = `translate3d(${x - 160}px, ${y - 160}px, 0)`
    },
    [reduced, finePointer, contextSafe],
  )

  const handlePointerLeave = useCallback(() => {
    if (!cardRef.current || !sheenRef.current) return
    sheenRef.current.style.opacity = '0'
    const runReset = contextSafe(() => {
      if (!cardRef.current) return
      gsap.killTweensOf(cardRef.current)
      if (reduced) {
        gsap.set(cardRef.current, { rotateX: 0, rotateY: 0 })
        return
      }
      gsap.to(cardRef.current, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    })
    runReset()
  }, [reduced, contextSafe])

  const toggleExpanded = useCallback(() => setExpanded((prev) => !prev), [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape') {
      setExpanded(false)
    }
  }, [])

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden rounded-[2rem] border bg-[#111114] p-6 will-change-transform ${tokens.border}`}
    >
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-80 w-80 rounded-full opacity-0 transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle, ${tokens.sheen} 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${tokens.badge}`}>
            {category}
          </span>
          <span className="font-mono text-xs text-zinc-400">
            {metricLabel}: <span className="text-zinc-100">{metricValue}</span>
          </span>
        </div>

        <div>
          <h3 className="text-xl font-semibold tracking-tight text-zinc-50">{title}</h3>
          <p className="mt-2 text-base leading-relaxed text-zinc-300">{summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={toggleExpanded}
            onKeyDown={handleKeyDown}
            className={`min-h-[44px] rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 ${tokens.ring}`}
          >
            {expanded ? 'Hide receipt' : 'Inspect mechanism'}
          </button>

          {href ? (
            <a
              href={href}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 ${tokens.ring}`}
            >
              Open reference
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        {expanded ? (
          <div
            role="region"
            aria-label={`${title} technical receipt`}
            className="border-t border-white/10 pt-4 text-sm leading-relaxed text-zinc-300"
          >
            {detail}
          </div>
        ) : null}
      </div>
    </article>
  )
}

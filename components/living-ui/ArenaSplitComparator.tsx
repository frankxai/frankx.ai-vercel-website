'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Monitor, Smartphone, Eye } from 'lucide-react'

export interface ComparatorSlot {
  id: string
  label: string
  modelLabel: string
  modeLabel: string
  harnessLabel: string
  mechanicalScore: number
  blindJudgeScore: number | null
  overallScore: number
  sha256: string
  htmlDoc?: string
  sandboxUrl?: string
}

export interface ArenaSplitComparatorProps {
  briefTitle: string
  briefSummary: string
  slotA: ComparatorSlot
  slotB: ComparatorSlot
  blindByDefault?: boolean
  onVote?: (winner: 'A' | 'B' | 'tie') => void
}

type ViewportMode = 'desktop' | 'mobile' | 'reduced'

const DESKTOP_LOGICAL_WIDTH = 1440
const MOBILE_LOGICAL_WIDTH = 375
const FRAME_DISPLAY_HEIGHT = 420

function ScaledViewportStage({
  logicalWidth,
  children,
}: {
  logicalWidth: number
  children: (iframeStyle: CSSProperties) => ReactNode
}) {
  const measureRef = useRef<HTMLDivElement>(null)
  const [availableWidth, setAvailableWidth] = useState<number | null>(null)

  useEffect(() => {
    const node = measureRef.current
    if (!node) return
    const update = () => {
      const next = node.clientWidth
      if (next > 0) setAvailableWidth(next)
    }
    update()
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update)
      ro.observe(node)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const fallbackWidth = logicalWidth === MOBILE_LOGICAL_WIDTH ? MOBILE_LOGICAL_WIDTH : 480
  const effectiveAvailable = availableWidth ?? fallbackWidth
  const scale = Math.min(1, Math.max(0.2, effectiveAvailable/logicalWidth))
  const scaledWidth = Math.round(logicalWidth * scale)
  const logicalHeight = Math.round(FRAME_DISPLAY_HEIGHT/scale)

  return (
    <div className="bg-[#09090b] p-3">
      <div ref={measureRef} className="flex w-full justify-center">
        <div
          className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0b]"
          style={{ width: `${scaledWidth}px`, height: `${FRAME_DISPLAY_HEIGHT}px` }}
        >
          {children({
            width: `${logicalWidth}px`,
            height: `${logicalHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Sandboxed side-by-side blind comparator with 1440px desktop, 375px mobile,
 * and reduced-motion viewport toggles.
 * Security invariant: iframe sandbox is strictly `allow-scripts` (opaque origin,
 * zero same-origin privileges).
 * License: MIT.
 */
export function ArenaSplitComparator({
  briefTitle,
  briefSummary,
  slotA,
  slotB,
  blindByDefault = true,
  onVote,
}: ArenaSplitComparatorProps) {
  const [viewport, setViewport] = useState<ViewportMode>('desktop')
  const [revealed, setRevealed] = useState(!blindByDefault)
  const [picked, setPicked] = useState<'A' | 'B' | 'tie' | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) setViewport('reduced')
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setViewport('reduced')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const handleVote = (winner: 'A' | 'B' | 'tie') => {
    setPicked(winner)
    setRevealed(true)
    onVote?.(winner)
  }

  const prepareSrcDoc = (html?: string) => {
    if (!html) return undefined
    const metaCsp =
      '<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
    const reducedInjection =
      viewport === 'reduced'
        ? '<style>*,*::before,*::after{animation:none !important;transition:none !important;scroll-behavior:auto !important;}</style>' +
          '<script>(function(){var om=window.matchMedia;window.matchMedia=function(q){if(typeof q==="string"&&q.indexOf("prefers-reduced-motion")!==-1){return{matches:true,media:q,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){}};}return om?om.call(window,q):{matches:false,media:q,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){}};};})();</script>'
        : ''
    const headPayload = `${metaCsp}${reducedInjection}`
    if (/<head[^>]*>/i.test(html)) {
      return html.replace(/<head[^>]*>/i, (m) => `${m}${headPayload}`)
    }
    return `${headPayload}${html}`
  }

  const slots: { key: 'A' | 'B'; data: ComparatorSlot }[] = [
    { key: 'A', data: slotA },
    { key: 'B', data: slotB },
  ]

  return (
    <section
      aria-label={`Blind comparison: ${briefTitle}`}
      className="rounded-[2rem] border border-white/10 bg-[#0d0e12] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-emerald-300">{briefTitle}</p>
          <p className="mt-1 text-base text-zinc-200">{briefSummary}</p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Viewport mode">
          <button
            type="button"
            aria-pressed={viewport === 'desktop'}
            onClick={() => setViewport('desktop')}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              viewport === 'desktop'
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            Desktop
          </button>
          <button
            type="button"
            aria-pressed={viewport === 'mobile'}
            onClick={() => setViewport('mobile')}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              viewport === 'mobile'
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            Mobile 375px
          </button>
          <button
            type="button"
            aria-pressed={viewport === 'reduced'}
            onClick={() => setViewport('reduced')}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              viewport === 'reduced'
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Reduced motion
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {slots.map(({ key, data }) => {
          const isWinner = picked === key
          const frameSrcDoc = prepareSrcDoc(data.htmlDoc)
          const logicalWidth = viewport === 'mobile' ? MOBILE_LOGICAL_WIDTH : DESKTOP_LOGICAL_WIDTH
          return (
            <div
              key={data.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-[#0a0a0b] ${
                isWinner ? 'border-emerald-400/60' : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                <span className="text-sm font-semibold text-zinc-100">
                  {revealed ? `${data.modelLabel} · ${data.modeLabel}` : `Candidate ${key}`}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  {revealed ? `${data.overallScore.toFixed(1)}/100` : `sha:${data.sha256.slice(0, 8)}`}
                </span>
              </div>

              {frameSrcDoc ? (
                <ScaledViewportStage logicalWidth={logicalWidth}>
                  {(iframeStyle) => (
                    <iframe
                      key={`${data.id}-${viewport}`}
                      title={revealed ? `${data.modelLabel} ${data.modeLabel}` : `Candidate ${key} sandbox`}
                      srcDoc={frameSrcDoc}
                      sandbox="allow-scripts"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      style={iframeStyle}
                      className="block border-0 bg-[#0a0a0b]"
                    />
                  )}
                </ScaledViewportStage>
              ) : data.sandboxUrl && viewport === 'reduced' ? (
                <div className="bg-[#09090b] p-3">
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0b]">
                    <div className="flex h-[420px] flex-col items-center justify-center gap-3 px-6 text-center text-sm text-zinc-300">
                      <p>Remote iframe paused while reduced-motion preview is active.</p>
                      <a
                        href={data.sandboxUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 text-xs font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        Open live sandbox
                      </a>
                    </div>
                  </div>
                </div>
              ) : data.sandboxUrl ? (
                <ScaledViewportStage logicalWidth={logicalWidth}>
                  {(iframeStyle) => (
                    <iframe
                      title={revealed ? `${data.modelLabel} ${data.modeLabel}` : `Candidate ${key} sandbox`}
                      src={data.sandboxUrl}
                      sandbox="allow-scripts"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      style={iframeStyle}
                      className="block border-0 bg-[#0a0a0b]"
                    />
                  )}
                </ScaledViewportStage>
              ) : (
                <div className="bg-[#09090b] p-3">
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0b]">
                    <div className="flex h-[420px] items-center justify-center px-6 text-center text-sm text-zinc-400">
                      Preview artifact unavailable.
                    </div>
                  </div>
                </div>
              )}

              {revealed ? (
                <div className="grid grid-cols-3 gap-2 border-t border-white/10 px-4 py-3 text-xs">
                  <div>
                    <p className="text-zinc-400">Harness</p>
                    <p className="mt-0.5 font-mono text-zinc-200">{data.harnessLabel}</p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Mechanical</p>
                    <p className="mt-0.5 font-mono text-emerald-300">{data.mechanicalScore}/100</p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Blind judge</p>
                    <p className="mt-0.5 font-mono text-cyan-300">
                      {data.blindJudgeScore !== null ? `${data.blindJudgeScore.toFixed(1)}/100` : 'pending'}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleVote('A')}
            className="min-h-[44px] rounded-full bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Prefer A
          </button>
          <button
            type="button"
            onClick={() => handleVote('B')}
            className="min-h-[44px] rounded-full border border-white/20 bg-white/[0.06] px-5 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Prefer B
          </button>
          <button
            type="button"
            onClick={() => handleVote('tie')}
            className="min-h-[44px] rounded-full border border-white/10 px-5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Tie
          </button>
        </div>

        <p role="status" aria-live="polite" className="text-sm text-zinc-300">
          {picked
            ? `Recorded local choice (${picked}). Identities revealed above.`
            : revealed
              ? 'Models revealed. Vote to compare or switch viewport.'
              : 'Pick before revealing model and mode. Sandboxed iframes have opaque origins.'}
        </p>
      </div>
    </section>
  )
}

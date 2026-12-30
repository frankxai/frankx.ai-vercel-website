'use client'

import { useEffect, useRef, useState } from 'react'

export type Thread = { from: string; to: string; tone: 'good' | 'warn' | 'quiet'; loose?: boolean }
type Line = { key: string; d: string; tone: Thread['tone']; active: boolean | null }

/**
 * Draws a line from each `[data-thread-from]` to its `[data-thread-to]` inside the parent element.
 *
 * Decoration on top of a complete page: every link it draws is also written as a number or a
 * sentence, so nothing is lost without JavaScript, on a phone or in a screen reader.
 */
export function Threads({ threads, active, runKey }: { threads: readonly Thread[]; active?: string | null; runKey?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const [lines, setLines] = useState<Line[]>([])

  useEffect(() => {
    const svg = ref.current
    const box = svg?.parentElement
    if (!svg || !box) return
    const draw = () => {
      if (getComputedStyle(svg).display === 'none') return setLines([])
      const origin = box.getBoundingClientRect()
      const next: Line[] = []
      threads.forEach((t, i) => {
        const to = box.querySelector(`[data-thread-to="${t.to}"]`)?.getBoundingClientRect()
        if (!to) return
        const x2 = to.left - origin.left - 10
        const y2 = to.top - origin.top + Math.min(to.height / 2, 26)
        const isActive = active ? t.to === active || t.from === active : null
        const key = `${t.from}-${t.to}-${i}`
        if (t.loose) {
          next.push({ key, tone: t.tone, active: isActive, d: `M${x2} ${y2}c-26 0 -20 16 -46 14` })
          return
        }
        const sources = box.querySelectorAll(`[data-thread-from~="${t.from}"]`)
        const rects = sources[sources.length - 1]?.getClientRects()
        const from = rects?.[rects.length - 1]
        if (!from) return
        const middle = from.top + from.height / 2
        // Start after the last word on that line, so the thread never strikes through text.
        const line = document.createRange()
        line.selectNodeContents(sources[sources.length - 1].closest('p, h2, legend') ?? sources[sources.length - 1])
        const right = Math.max(from.right, ...[...line.getClientRects()].filter((r) => r.top < middle && r.bottom > middle).map((r) => r.right))
        const x1 = right - origin.left + 10
        const y1 = middle - origin.top
        // Run level to the edge of the column first, so the curve never crosses the text in it.
        const column = sources[0].closest('[data-thread-column]')?.getBoundingClientRect()
        const turn = Math.max(x1, column ? column.right - origin.left : x1)
        const bend = Math.max(16, (x2 - turn) * 0.5)
        next.push({ key, tone: t.tone, active: isActive, d: `M${x1} ${y1}H${turn}C${turn + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}` })
      })
      setLines(next)
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(box)
    // The text can reflow without the box changing height.
    box.querySelectorAll('[data-thread-column]').forEach((c) => observer.observe(c))
    document.fonts?.ready.then(draw).catch(() => undefined)
    return () => observer.disconnect()
  }, [threads, active])

  return (
    <svg ref={ref} className="rs-threads" aria-hidden="true" focusable="false">
      <g key={runKey} className={runKey ? 'rs-threads-drawn' : undefined}>
        {lines.map((l) => (
          <path key={l.key} d={l.d} data-tone={l.tone} data-dim={l.active === false || undefined} />
        ))}
      </g>
    </svg>
  )
}

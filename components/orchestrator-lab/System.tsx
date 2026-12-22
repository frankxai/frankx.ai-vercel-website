'use client'

import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactElement } from 'react'

import { ScrollScene } from '@/components/motion'
import { WEEKS } from '@/data/orchestrator-lab'

/** What is etched into each layer, on a 100 by 100 plate. */
const ETCHINGS: ReactElement[] = [
  // A specification: five fields, each with its own content.
  <g key="spec">
    {[22, 36, 50, 64, 78].map((y, i) => (
      <g key={y}>
        <rect x="17" y={y - 3} width="6" height="6" rx="1" />
        <path d={`M31 ${y}H${[80, 66, 74, 58, 70][i]}`} />
      </g>
    ))}
  </g>,
  // A memory: dated facts, one of them replaced by a later one.
  <g key="memory">
    <path d="M16 30H84M16 50H84M16 70H84" />
    {[[28, 30], [58, 30], [40, 50], [72, 50], [24, 70], [52, 70]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.4" />)}
    <path d="M40 46C44 38 66 38 71 45M37.6 52.4L42.4 47.6" />
  </g>,
  // Six tools around a server, one behind a gate.
  <g key="tools">
    <rect x="38" y="38" width="24" height="24" rx="4" />
    <path d="M38 50H22M62 50H78M44 38L34 23M56 38L66 23M44 62L34 77M56 62L66 77M68 44V56M71 44V56" />
    {[[18, 50], [82, 50], [32, 20], [68, 20], [32, 80], [68, 80]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}
  </g>,
  // One agent hands work to four, a program joins the answers.
  <g key="agents">
    {[20, 40, 60, 80].map((y) => (
      <g key={y}>
        <path d={`M23 50L46 ${y}M54 ${y}L77 50`} />
        <circle cx="50" cy={y} r="4" />
      </g>
    ))}
    <circle cx="18" cy="50" r="5" />
    <rect x="77" y="45" width="10" height="10" rx="1.5" />
  </g>,
  // Seven cases, five runs each: the 35 runs of the reference system.
  <g key="runs">
    {Array.from({ length: 35 }, (_, i) => <rect key={i} x={16 + (i % 7) * 10} y={26 + Math.floor(i / 7) * 10} width="6" height="6" rx="1" />)}
  </g>,
  // One repository that holds the rest.
  <g key="repository">
    <rect x="16" y="16" width="68" height="68" rx="4" />
    <path d="M28 28V74M28 38H40M28 50H40M28 62H40M28 74H40" />
    <path d="M46 38H72M46 50H66M46 62H70M46 74H60" />
  </g>,
]

const LAST = WEEKS.length - 1

/** The stack stands beside the weeks, outside each week's own scene. */
const find = (what: string, i: number) => document.querySelectorAll<HTMLElement>(`[data-system] [data-${what}="${i}"]`)

/**
 * The page's set piece: the member's system as six layers, one for each week. The plates are plain
 * elements in CSS 3D. Scrolling a week into view lowers its layer onto the stack and lights it.
 * Text is never animated.
 */
export function System(): ReactElement {
  const root = useRef<HTMLDivElement>(null)

  // Without motion the finished stack stands still, and only the light follows the reader.
  useEffect(() => {
    const el = root.current
    if (!el || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const steps = [...el.querySelectorAll<HTMLElement>('[data-week]')]
    const lights = [...el.querySelectorAll<HTMLElement>('[data-light]')]
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const on = steps.indexOf(entry.target as HTMLElement)
          lights.forEach((l) => { l.style.opacity = Number(l.dataset.light) === on ? '1' : '0' })
        }
      },
      { rootMargin: '-60% 0px -39% 0px' },
    )
    steps.forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  return (
    <div ref={root} data-system className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-x-12">
      {/* The site shell hides sideways overflow, which also switches off `position: sticky`. Clipping does the same job without that. */}
      <style>{'body:has([data-system]),#main:has([data-system]){overflow:visible;overflow-x:clip}'}</style>

      <div aria-hidden className="sticky top-0 z-10 h-[38svh] self-start overflow-hidden bg-void [--s:min(43vw,20.5svh)] lg:order-2 lg:h-[100svh] lg:overflow-visible lg:bg-transparent lg:[--s:min(24.5vw,46svh)]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_42%_at_50%_54%,rgba(233,182,90,0.10),transparent)]" />
        <div className="absolute left-1/2 top-[72%] h-[var(--s)] w-[var(--s)] -translate-x-[78%] -translate-y-1/2 [transform-style:preserve-3d] lg:top-[68%] lg:-translate-x-[72%]">
          <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(57deg)_rotateZ(-45deg)]">
            {WEEKS.map((w, i) => (
              <div
                key={w.name}
                data-plate={i}
                style={{ '--i': i, '--up': 0 } as CSSProperties}
                className="absolute inset-0 rounded-[9%] border border-white/25 bg-[linear-gradient(135deg,rgba(38,38,41,0.94),rgba(17,17,19,0.94))] shadow-[-1px_1px_0_#2c2c30,-2px_2px_0_#28282b,-3px_3px_0_#242427,-4px_4px_0_#202023,-5px_5px_0_#1c1c1f,-6px_6px_0_#18181a,-22px_22px_34px_rgba(0,0,0,0.55)] [transform:translateZ(calc(var(--s)*(var(--i)*0.2+var(--up)*0.75)))]"
              >
                <svg viewBox="0 0 100 100" fill="none" strokeWidth="0.9" className="absolute inset-0 h-full w-full stroke-white/45">{ETCHINGS[i]}</svg>
                <div data-light={i} className="absolute -inset-px rounded-[9%] border border-[#f0c274] bg-[#e9b65a]/[0.10] shadow-[0_0_46px_rgba(233,182,90,0.35)]" style={{ opacity: i === LAST ? 1 : 0 }}>
                  <svg viewBox="0 0 100 100" fill="none" strokeWidth="1.1" className="absolute inset-0 h-full w-full stroke-[#f7d08a]">{ETCHINGS[i]}</svg>
                </div>
              </div>
            ))}
          </div>
          {WEEKS.map((w, i) => (
            <div key={w.name} data-label={i} style={{ '--i': i } as CSSProperties} className="absolute left-[122%] top-1/2 flex items-center gap-2 whitespace-nowrap [transform:translateY(calc(-50%-var(--s)*var(--i)*0.168))] lg:gap-3">
              <span className="relative block h-px w-[calc(var(--s)*0.12)] bg-white/30"><span data-light={i} className="absolute inset-0 bg-[#f0c274]" style={{ opacity: i === LAST ? 1 : 0 }} /></span>
              <span className="relative text-[11px] font-medium text-white/60 lg:text-[15px]">
                {w.layer}
                <span data-light={i} className="absolute inset-0 text-[#f0c274]" style={{ opacity: i === LAST ? 1 : 0 }}>{w.layer}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-void to-transparent lg:h-24" />
      </div>

      <ol className="lg:order-1">
        {WEEKS.map((w, i) => (
          <li key={w.name} data-week={i}>
            <ScrollScene
              start="top 78%"
              end="top 34%"
              scrub={0.5}
              className="flex flex-col justify-center py-12 lg:min-h-[100svh] lg:py-20"
              timeline={(tl) => {
                tl.fromTo(find('plate', i), { '--up': 1, opacity: 0 }, { '--up': 0, opacity: 1, duration: 1, ease: 'none' }, 0)
                  .fromTo(find('label', i), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.6)
                  .fromTo(find('light', i), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.6)
                if (i) tl.fromTo(find('light', i - 1), { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'none', immediateRender: false }, 0.4)
              }}
            >
              <p className="text-[15px] font-medium text-[#f0c274]">Week {i + 1}, {w.date}</p>
              <h3 className="mt-3 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-white text-balance sm:text-5xl">{w.title}</h3>
              <p className="mt-5 max-w-[36rem] text-pretty text-[17px] leading-relaxed text-white/85 lg:text-lg lg:leading-relaxed">{w.build}</p>

              <div className="mt-7 max-w-[36rem] overflow-hidden rounded-xl border border-white/[0.14] bg-[#0f0f11]">
                <p className="border-b border-white/[0.12] px-4 py-2.5 font-mono text-[13px] text-white/70 sm:px-5">{w.file}</p>
                <dl className="px-4 py-3 font-mono text-[13px] leading-relaxed sm:px-5 sm:text-sm">
                  {w.rows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-x-4 py-1 sm:grid-cols-[11.5rem_1fr]">
                      <dt className="text-[#f0c274]">{k}</dt>
                      <dd className="text-white/85">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-7 grid max-w-[36rem] gap-x-6 gap-y-2 border-l-2 border-[#e9b65a] pl-5">
                <p className="font-display text-3xl font-semibold tabular-nums tracking-tight text-white sm:text-4xl">{w.finding.figure}</p>
                <p className="text-pretty text-[15px] leading-relaxed text-white/80 sm:text-base sm:leading-relaxed">{w.finding.text}</p>
                <a href={w.finding.href} target="_blank" rel="noreferrer" className="w-fit text-[13px] leading-relaxed text-white/60 underline decoration-white/25 underline-offset-4 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#f0c274] sm:text-sm">{w.finding.cite}</a>
              </div>
            </ScrollScene>
          </li>
        ))}
        {/* The finished system: every layer lit at once. */}
        <li aria-hidden className="hidden lg:block">
          <ScrollScene
            start="top 85%"
            end="top 35%"
            scrub={0.5}
            className="h-[60svh]"
            timeline={(tl) => {
              for (let i = 0; i < LAST; i++) tl.fromTo(find('light', i), { opacity: 0 }, { opacity: 0.8, duration: 0.4, ease: 'none', immediateRender: false }, i * 0.12)
            }}
          >
            {null}
          </ScrollScene>
        </li>
      </ol>
    </div>
  )
}

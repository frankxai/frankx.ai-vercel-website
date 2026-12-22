'use client'

import { useEffect, useRef, useState } from 'react'
import { founderLayers } from '../content'

const lastIndex = founderLayers.length - 1

function Stack({ reached, className = '' }: { reached: number; className?: string }) {
  const assembled = reached >= lastIndex
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <p
        className={`text-[15px] transition-colors duration-500 ${assembled ? 'text-[#34d399]' : 'text-[#a1a1aa]'}`}
        aria-live="polite"
      >
        {assembled ? 'One operating system' : `${reached + 1} of ${founderLayers.length} layers in place`}
      </p>
      <ol className="flex flex-col-reverse gap-2" aria-label="Five operating layers, foundation first">
        {founderLayers.map((layer, i) => {
          const placed = i <= reached
          return (
            <li
              key={layer.name}
              className={`flex h-14 items-center justify-between rounded-lg border px-5 transition-[transform,background-color,border-color] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none sm:h-16 ${
                placed
                  ? 'translate-y-0 border-[#10b981]/60 bg-[#0f2a20]'
                  : '-translate-y-2 border-dashed border-[#3f3f46] bg-transparent'
              }`}
            >
              <span className={`text-[17px] font-medium ${placed ? 'text-[#fafafa]' : 'text-[#a1a1aa]'}`}>{layer.name}</span>
              <span className={`text-[15px] tabular-nums ${placed ? 'text-[#34d399]' : 'text-[#71717a]'}`}>
                Layer {i + 1}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function LayerAssembly() {
  const [reached, setReached] = useState(lastIndex)
  const stepRefs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktop = window.matchMedia('(min-width: 1024px)')
    if (reduce.matches || !desktop.matches) return

    setReached(0)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = Number((entry.target as HTMLElement).dataset.index)
          setReached((prev) => Math.max(prev, index))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    stepRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section aria-labelledby="c-layers" className="bg-[#09090b] py-20 text-[#fafafa] sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 sm:px-8">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2 id="c-layers" className="text-balance text-4xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
            Five layers, built as one system.
          </h2>
          <p className="text-pretty text-[18px] leading-relaxed text-[#c4c4cc]">
            A tool solves one task. The work needs the layers under it to hold together, starting with you.
          </p>
        </div>

        <Stack reached={lastIndex} className="lg:hidden" />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <ol className="flex flex-col lg:col-span-6">
            {founderLayers.map((layer, i) => (
              <li
                key={layer.name}
                ref={(el) => {
                  stepRefs.current[i] = el
                }}
                data-index={i}
                className="flex flex-col gap-3 border-t border-[#27272a] py-8 lg:min-h-[52svh] lg:justify-center lg:py-0"
              >
                <span className="text-[15px] tabular-nums text-[#34d399]">Layer {i + 1}</span>
                <h3 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">{layer.name}</h3>
                <p className="max-w-md text-pretty text-[18px] leading-relaxed text-[#c4c4cc]">{layer.line}</p>
              </li>
            ))}
          </ol>
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-[calc(50svh-11rem)]">
              <Stack reached={reached} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

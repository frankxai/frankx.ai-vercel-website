'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface VisualItem {
  slug: string
  title: string
  image?: string
  category: string
}

export default function PremiumVisualCarousel({ items }: { items: VisualItem[] }) {
  const track = useRef<HTMLUListElement>(null)
  function move(direction: number) {
    const row = track.current
    if (!row || row.children.length < 2) return
    const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left
    row.scrollBy({ left: direction * step })
  }

  return (
    <section aria-label="Visual guides" className="my-12">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">Visual guides</h2>
        {items.length > 1 && (
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1)} className="rounded-full border border-white/20 p-3 hover:bg-white/10 focus-visible:outline-emerald-300" aria-label="Previous visual guide">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => move(1)} className="rounded-full border border-white/20 p-3 hover:bg-white/10 focus-visible:outline-emerald-300" aria-label="Next visual guide">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
      {items.length > 1 && <p className="mb-3 text-xs text-white/60 tracking-widest">Drag to browse or use the arrow buttons.</p>}
      <ul ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 motion-safe:scroll-smooth">
        {items.map(item => (
          <li key={item.slug} className="w-[91%] max-w-[25rem] shrink-0 snap-start">
            <Link href={`/blog/${item.slug}`} className="group block rounded-xl p-1 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-emerald-300">
              {item.image && (
                <div className="relative aspect-video overflow-hidden rounded-xl">
                  <Image src={item.image} alt="" fill sizes="(max-width: 480px) 90vw, 400px" className="object-contain" />
                </div>
              )}
              <p className="mb-1 mt-4 text-sm text-emerald-200">{item.category}</p>
              <h3 className="text-lg font-semibold leading-snug tracking-tight text-white group-hover:text-emerald-200">{item.title}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

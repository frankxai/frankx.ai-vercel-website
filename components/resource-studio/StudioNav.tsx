'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

/** Only routes that exist today. Case studies join when their pages are published. */
const MAKE = [
  { href: '/resources', label: 'All resources' },
  { href: '/resources/career-navigator', label: 'Career navigator' },
  { href: '/resources/architecture-review', label: 'Architecture review' },
]
const READ = [
  { href: '/work', label: 'Work' },
  { href: '/blog', label: 'Field notes' },
  { href: '/workshops', label: 'Workshops' },
]
const MEET = [
  { href: '/mentorship', label: 'Mentorship' },
  { href: '/advisory', label: 'Advisory' },
]

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e9d8b4]'

export function StudioNav({ current, sessionsOpen }: { current: string; sessionsOpen: boolean }) {
  const strip = useRef<HTMLDivElement>(null)
  // On a phone the strip scrolls sideways. Start it at the page the visitor is on.
  useEffect(() => {
    const active = strip.current?.querySelector<HTMLElement>('[aria-current]')
    if (strip.current && active) strip.current.scrollLeft = active.offsetLeft - 20
  }, [current])
  const groups = [
    { label: 'Resources', items: MAKE },
    { label: 'Read', items: READ },
    ...(sessionsOpen ? [{ label: 'With Frank', items: MEET }] : []),
  ]
  return (
    <nav
      aria-label="Resource studio"
      className="border-b border-white/10 xl:sticky xl:top-32 xl:self-start xl:border-b-0 print:hidden"
    >
      <div ref={strip} className="relative flex gap-1 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:px-8 xl:block xl:space-y-6 xl:overflow-visible xl:px-0 xl:pb-0 [&::-webkit-scrollbar]:hidden">
        {groups.map((group) => (
          <div key={group.label} className="flex gap-1 xl:block">
            <p className="hidden px-3 pb-2 text-sm text-white/60 xl:block">{group.label}</p>
            <ul className="flex gap-1 xl:block xl:space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === current
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm transition-colors motion-reduce:transition-none ${FOCUS} ${
                        active ? 'bg-white/[0.08] font-medium text-white' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

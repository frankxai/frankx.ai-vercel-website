import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ACOS_SURFACE } from '@/lib/acos/public-surface'
import { AmbitionLine } from './AmbitionLine'
import { ListenButton } from './ListenButton'
import { TrackedLink } from './TrackedLink'
import { focusRing, ink, primaryButton, quietButton, shell, soft } from './style'
import type { StudioTrack } from './types'

const heroHeadline = 'Get extraordinary with AI'

const takeaways = [
  { href: '/acos', strong: `${ACOS_SURFACE.skills} open-source skills`, rest: 'for Claude Code' },
  { href: '/books', strong: 'Books', rest: 'to read free in your browser' },
  { href: '/music-lab', strong: 'Instruments', rest: 'to play in your browser' },
]

export function StudioOpening({ featuredTrack }: { featuredTrack: StudioTrack }) {
  return (
    <section
      data-home-section="opening"
      aria-labelledby="studio-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0a0a0b]"
    >
      <div className="pointer-events-none absolute inset-0 -z-20 lg:left-[38%]">
        <Image
          src="/images/home/obsidian-prism-hero.webp"
          alt="An obsidian glass polyhedron framed by thin brass orbital rings with a warm core of light"
          fill
          preload
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="object-cover object-[50%_40%] opacity-65 sm:opacity-75 lg:opacity-95"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0a0a0b_16%,rgba(10,10,11,0.78)_48%,rgba(10,10,11,0.34)_82%,rgba(10,10,11,0.5)_100%)] lg:bg-[linear-gradient(90deg,#0a0a0b_0%,#0a0a0b_26%,rgba(10,10,11,0.68)_48%,rgba(10,10,11,0.08)_78%,rgba(10,10,11,0.22)_100%),linear-gradient(to_top,#0a0a0b_0%,rgba(10,10,11,0.38)_28%,rgba(10,10,11,0.04)_68%)]"
      />

      <div
        className={`${shell} my-auto flex flex-col gap-10 pb-8 pt-24 sm:pb-10 sm:pt-28 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pb-12 lg:pt-32`}
      >
        <div className="flex max-w-3xl flex-col gap-5">
          <p className={`text-[17px] ${soft}`}>Frank Riemer, AI Architect and musician in Amsterdam</p>
          <h1
            id="studio-title"
            className={`text-balance font-serif text-[3.1rem] leading-[0.98] tracking-[-0.025em] sm:text-7xl lg:text-[6.25rem] ${ink}`}
          >
            {heroHeadline}
          </h1>
          <AmbitionLine />
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-[#d4dce3] sm:text-xl">
            Describe one job to the AI Architect. It asks up to three questions and writes a one-page blueprint:
            who owns each step, what to build first and how to test it. Free, with no email needed.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <TrackedLink type="architect" href="/architect" className={primaryButton}>
              Meet your AI Architect <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink type="work_with_frank" href="/work-with-me" className={quietButton}>
              Work with Frank
            </TrackedLink>
          </div>
        </div>

        <div className="relative flex w-full max-w-sm flex-col gap-4 overflow-hidden rounded-2xl border border-[#e9b06a]/30 bg-[#0a0a0b]/80 p-5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#e9b06a]/45 to-transparent"
          />
          <div className="flex items-center gap-4">
            <Image src={featuredTrack.imageUrl} alt="" width={64} height={64} className="h-16 w-16 rounded-lg object-cover ring-1 ring-white/10" />
            <div className="min-w-0">
              <p className="text-base leading-snug text-[#e9b06a]">{featuredTrack.kicker}</p>
              <p className={`truncate font-serif text-2xl leading-tight ${ink}`}>{featuredTrack.title}</p>
            </div>
          </div>
          <ListenButton
            track={featuredTrack}
            className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#e9b06a]/55 bg-[#e9b06a]/[0.06] px-6 text-[17px] text-[#f5f6f7] transition-colors hover:bg-[#e9b06a]/15 ${focusRing}`}
          />
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0a0a0b]/85 backdrop-blur-md">
        <ul className={`${shell} grid sm:grid-cols-3 sm:divide-x sm:divide-white/10`}>
          {takeaways.map((item, idx) => (
            <li key={item.href} className={idx === 0 ? 'sm:pr-8' : idx === 2 ? 'sm:pl-8' : 'sm:px-8'}>
              <Link
                href={item.href}
                className={`inline-flex min-h-14 w-full items-center gap-3 text-[17px] ${soft} underline-offset-4 hover:underline ${focusRing}`}
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6ee7b7]" aria-hidden="true" />
                <span>
                  <span className={`font-medium ${ink}`}>{item.strong}</span> {item.rest}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

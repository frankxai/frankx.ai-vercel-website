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
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#0e0b09]"
    >
      <Image
        src="/images/home/music-lab-studio-v2.webp"
        alt="The studio at night: a grand piano and a synthesizer in a walnut room, crossed by a thread of amber light"
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[38%_50%] sm:object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0e0b09_18%,rgba(14,11,9,0.86)_52%,rgba(14,11,9,0.2)_82%,rgba(14,11,9,0.45)_100%)] lg:bg-[linear-gradient(to_top,#0e0b09_4%,rgba(14,11,9,0.76)_40%,rgba(14,11,9,0.05)_78%)]"
      />

      <div className={`${shell} flex flex-col gap-10 pb-12 pt-40 lg:flex-row lg:items-end lg:justify-between lg:gap-16`}>
        <div className="flex max-w-3xl flex-col gap-5">
          <p className={`text-[17px] ${soft}`}>Frank Riemer, AI Architect and musician in Amsterdam</p>
          <h1
            id="studio-title"
            className={`text-balance font-serif text-[3.1rem] leading-[0.98] tracking-[-0.025em] sm:text-7xl lg:text-[6.25rem] ${ink}`}
          >
            {heroHeadline}
          </h1>
          <AmbitionLine />
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-[#eadcc8] sm:text-xl">
            Describe one job to my AI Architect. It asks up to three questions and writes a one-page system blueprint:
            who does each step, what to build first and how to test it. Free, and no email needed.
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

        <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-[#f6ecdd]/15 bg-[#0e0b09]/50 p-5 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <Image src={featuredTrack.imageUrl} alt="" width={64} height={64} className="h-16 w-16 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className={`text-base leading-snug ${soft}`}>{featuredTrack.kicker}</p>
              <p className={`truncate font-serif text-2xl leading-tight ${ink}`}>{featuredTrack.title}</p>
            </div>
          </div>
          <ListenButton
            track={featuredTrack}
            className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#e9b06a]/60 px-6 text-[17px] text-[#f6ecdd] transition-colors hover:bg-[#e9b06a]/15 ${focusRing}`}
          />
        </div>
      </div>

      <div className="border-t border-[#f6ecdd]/10 bg-[#0e0b09]/70 backdrop-blur-md">
        <ul className={`${shell} grid gap-x-8 py-4 sm:grid-cols-3 sm:py-5`}>
          {takeaways.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`inline-flex min-h-11 items-center text-[17px] ${soft} underline-offset-4 hover:underline ${focusRing}`}
              >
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

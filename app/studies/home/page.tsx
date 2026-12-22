import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { focusRing, studyRobots } from '@/components/studies/home/content'

export const metadata: Metadata = {
  title: 'Homepage studies',
  description: 'Three directions for the frankx.ai homepage. Not for indexing.',
  robots: studyRobots,
}

const directions = [
  {
    href: '/studies/home-a',
    name: 'A. The late studio',
    headline: 'Build a world you can hear.',
    note: 'It feels warm and personal, with the music in your hands first, but a founder has to scroll to the end before they are invited in.',
  },
  {
    href: '/studies/home-b',
    name: 'B. The catalogue',
    headline: 'Songs, systems and stories from one studio in Amsterdam.',
    note: 'It feels confident and complete, with every kind of work given equal weight, but the business offer reads as one release among many.',
  },
  {
    href: '/studies/home-c',
    name: "C. The founder's door",
    headline: 'Put AI to work inside your company, with someone who builds.',
    note: 'It speaks to the buyer from the first line and converts most directly, but the music and books arrive later as supporting evidence.',
  },
] as const

export default function HomeStudiesPage() {
  return (
    <main id="main" className="min-h-[100svh] bg-[#0b0b0c] px-5 pb-20 pt-32 font-sans text-[#f4f4f5] sm:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-balance text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Three homepage directions</h1>
          <p className="max-w-2xl text-pretty text-[18px] leading-relaxed text-[#c4c4cc]">
            Each one keeps the same seven jobs and the same facts. They differ in who the page speaks to first and how
            it feels to arrive.
          </p>
        </div>
        <ol className="flex flex-col">
          {directions.map((d) => (
            <li key={d.href} className="border-t border-[#27272a] last:border-b">
              <Link
                href={d.href}
                className={`group flex flex-col gap-3 py-8 focus-visible:outline-[#34d399] ${focusRing}`}
              >
                <span className="flex items-center justify-between gap-4 text-[17px] text-[#34d399]">
                  {d.name}
                  <ArrowRight className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className="text-balance text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{d.headline}</span>
                <span className="max-w-2xl text-[17px] leading-relaxed text-[#c4c4cc]">{d.note}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}

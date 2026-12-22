import Image from 'next/image'
import Link from 'next/link'
import { ListenButton } from '../ListenButton'
import { focusRing, release } from '../content'

const index = [
  { label: 'Songs', href: '#songs' },
  { label: 'Books', href: '#books' },
  { label: 'Characters', href: '#characters' },
  { label: 'Systems', href: '#systems' },
  { label: 'Writing', href: '#writing' },
  { label: 'For founders', href: '#founders' },
] as const

export function CatalogueOpening() {
  return (
    <section
      id="songs"
      aria-labelledby="b-title"
      className="flex min-h-[100svh] flex-col bg-[#f3f3f0] pt-24 text-[#121211] sm:pt-28"
    >
      <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-10 px-5 pb-28 sm:px-8 lg:gap-8 lg:px-12">
        <div className="flex items-baseline justify-between gap-6 border-b border-[#121211] pb-3 text-[15px]">
          <span>Frank Riemer, catalogue</span>
          <span className="text-[#4f4f4a]">Amsterdam</span>
        </div>

        <div className="grid flex-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between gap-10 lg:col-span-8">
            <h1
              id="b-title"
              className="text-balance font-display text-[2.75rem] font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:text-[5.5rem] 2xl:text-[6.25rem]"
            >
              Songs, systems and stories from one studio in Amsterdam.
            </h1>
            <div className="flex max-w-xl flex-col gap-6">
              <p className="text-pretty text-[18px] leading-relaxed text-[#3a3a36]">
                I&apos;m Frank. I build AI systems, make music, write and teach from the work itself. Everything here
                is listed the same way: what it is, the year, one line.
              </p>
              <ListenButton
                label="Play the latest release"
                className={`inline-flex min-h-12 w-fit items-center gap-3 rounded-full bg-[#121211] px-6 text-[17px] font-medium text-[#f3f3f0] transition-colors hover:bg-[#047857] focus-visible:outline-[#047857] ${focusRing}`}
              />
            </div>
          </div>

          <figure className="flex flex-col gap-3 lg:col-span-4 lg:justify-end">
            <div className="relative aspect-square w-full overflow-hidden">
              <Image
                src={release.imageUrl}
                alt="Cover art for Star Show Us: a violin resting on a sunlit wooden floor"
                fill
                preload
                sizes="(min-width: 1024px) 30vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="flex flex-col gap-1">
              <span className="flex items-baseline justify-between gap-4 border-t border-[#121211] pt-2">
                <span className="font-display text-2xl font-semibold tracking-tight">{release.title}</span>
                <span className="text-[15px] tabular-nums text-[#4f4f4a]">Song · 2026 · {release.duration}</span>
              </span>
              <span className="text-[17px] leading-relaxed text-[#3a3a36]">
                Latin progressive house, with violin and some jazz.
              </span>
            </figcaption>
          </figure>
        </div>

        <nav aria-label="Catalogue sections" className="border-t border-[#121211] pt-2">
          <ul className="flex flex-wrap gap-x-8">
            {index.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`inline-flex min-h-11 items-center text-[17px] underline-offset-4 hover:underline focus-visible:outline-[#047857] ${focusRing}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}

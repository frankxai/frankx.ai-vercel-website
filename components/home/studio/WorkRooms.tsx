import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ACOS_SURFACE } from '@/lib/acos/public-surface'
import { BlueprintSheet } from './BlueprintSheet'
import { ListenButton } from './ListenButton'
import { focusRing, heading, ink, lamp, shell, soft, textLink } from './style'
import type { StudioBook, StudioPost, StudioTrack } from './types'

const systems = [
  {
    href: '/acos',
    title: 'Agentic Creator OS',
    line: `The system I build with, open source. ${ACOS_SURFACE.skills} skills and ${ACOS_SURFACE.commands} commands for Claude Code.`,
  },
  {
    href: '/ai-architecture',
    title: 'AI architecture hub',
    line: 'Open a working system, see what every part does, and start from its code.',
  },
  {
    href: '/products',
    title: 'Everything you can take home',
    line: 'Code, a workbook, guides and books, all free to open today.',
  },
]

export function SystemsRoom() {
  return (
    <section
      data-home-section="systems"
      aria-labelledby="studio-systems"
      className="bg-[radial-gradient(110%_70%_at_75%_0%,#2b1d10_0%,#0e0b09_62%)] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-16 lg:gap-20`}>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="studio-systems" className={heading}>
              Bring one job, leave with a plan
            </h2>
            <p className={`text-pretty text-lg leading-relaxed ${soft}`}>
              You describe the job in your own words. The AI Architect works out who does what, what to build first and
              what could go wrong. Then it puts all of it on one page that you can copy, download or print.
            </p>
            <p className={`text-pretty text-lg leading-relaxed ${soft}`}>
              It also shows where you decide. In this example an agent drafts the reply, and a person sends it.
            </p>
          </div>
          <div className="lg:col-span-7">
            <BlueprintSheet />
          </div>
        </div>

        <ul className="grid border-t border-[#f6ecdd]/15 lg:grid-cols-3 lg:gap-12">
          {systems.map((system) => (
            <li key={system.href} className="border-b border-[#f6ecdd]/15 lg:border-b-0">
              <Link href={system.href} className={`group flex h-full flex-col gap-2 py-7 ${focusRing}`}>
                <span className={`flex items-center justify-between gap-4 font-serif text-2xl sm:text-[1.7rem] ${ink}`}>
                  {system.title}
                  <ArrowRight
                    className={`h-5 w-5 shrink-0 ${lamp} transition-transform duration-200 motion-safe:group-hover:translate-x-1`}
                    aria-hidden="true"
                  />
                </span>
                <span className={`max-w-md text-[17px] leading-relaxed ${soft}`}>{system.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function ReleaseRoom({ featuredTrack }: { featuredTrack: StudioTrack }) {
  return (
    <section data-home-section="release" aria-labelledby="studio-release" className="bg-[#0e0b09] py-20 sm:py-28">
      <div className={`${shell} flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-20`}>
        <div className="relative aspect-square w-full overflow-hidden rounded-[3px] shadow-[0_40px_120px_-40px_rgba(233,176,106,0.45)] lg:w-[46%]">
          <Image
            src={featuredTrack.imageUrl}
            alt={`Cover art for ${featuredTrack.title}: a violin resting on a sunlit wooden floor`}
            fill
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start gap-6 lg:w-[54%]">
          <p className={`text-[17px] ${lamp}`}>{featuredTrack.kicker}</p>
          <h2 id="studio-release" className={`font-serif text-6xl leading-none sm:text-7xl ${ink}`}>
            {featuredTrack.title}
          </h2>
          <p className={`max-w-xl text-pretty text-lg leading-relaxed ${soft}`}>
            Latin progressive house, with violin and a little jazz in it. Press play and it keeps going while you look
            around.
          </p>
          <ListenButton
            track={featuredTrack}
            className={`inline-flex min-h-[3.25rem] items-center gap-3 rounded-full bg-[#e9b06a] px-7 text-lg font-medium text-[#1a120a] transition-colors hover:bg-[#f4c588] ${focusRing}`}
          />
          <div className="flex flex-col gap-x-8 gap-y-1 pt-2 sm:flex-row">
            <Link href="/music" className={textLink}>
              Hear the rest of the music <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/music-lab" className={textLink}>
              Play the violin yourself <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CharacterRoom() {
  return (
    <section
      data-home-section="cast"
      aria-labelledby="studio-cast"
      className="bg-[radial-gradient(90%_60%_at_10%_20%,#241a12_0%,#0e0b09_65%)] py-20 sm:py-28"
    >
      <div className={`${shell} grid gap-10 lg:grid-cols-12 lg:gap-12`}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] lg:col-span-5 lg:row-span-2">
          <Image
            src="/images/flagship-preview/piano-conductor.png"
            alt="Mini Frank in headphones conducting glowing musical notes across piano keys, a canal and bridge behind him"
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-end gap-6 lg:col-span-6 lg:col-start-7">
          <h2 id="studio-cast" className={heading}>
            The studio has a cast
          </h2>
          <p className={`max-w-lg text-pretty text-lg leading-relaxed ${soft}`}>
            Mini Frank is the small, animated version of me who turns up in the stories and the artwork. FRANK-Ω is my
            digital twin. The copper robot looks after the books, and the red lobster decides when something is ready to
            ship.
          </p>
          <div className="flex flex-col">
            <Link href="/frankx" className={textLink}>
              Meet FRANK-Ω <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/guides/mini-me-storyboard" className={textLink}>
              Make a small version of yourself <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/frank-riemer" className={textLink}>
              Meet the full-size Frank <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] lg:col-span-7 lg:col-start-6">
          <Image
            src="/images/flagship-preview/amsterdam-table.png"
            alt="Mini Frank at a candlelit table with friends and two small robots, an Amsterdam canal at night through the window"
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-[50%_35%]"
          />
        </div>
      </div>
    </section>
  )
}

// Shown first when they are in the list. Each has published chapters and a real cover.
const SHELF = ['fable', 'the-wordless-laws-book-two', 'love-and-poetry']

export function BookShelf({ books }: { books: StudioBook[] }) {
  const chosen = SHELF.flatMap((slug) => books.filter((book) => book.slug === slug))
  const shelf = [...chosen, ...books.filter((book) => !chosen.includes(book))].slice(0, 3)

  return (
    <section data-home-section="books" aria-labelledby="studio-books" className="bg-[#0e0b09] py-20 sm:py-28">
      <div className={`${shell} flex flex-col gap-12`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h2 id="studio-books" className={heading}>
              Read one tonight
            </h2>
            <p className={`max-w-lg text-lg leading-relaxed ${soft}`}>
              Every published chapter opens in your browser, free and without an account.
            </p>
          </div>
          <Link href="/books" className={textLink}>
            See the whole shelf <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {shelf.map((book) => (
            <li key={book.slug}>
              <Link href={`/books/${book.slug}`} className={`group flex flex-col gap-4 ${focusRing}`}>
                <span className="relative block aspect-[2/3] overflow-hidden rounded-[3px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                  <Image
                    src={book.coverImage}
                    alt={`Cover of ${book.title}`}
                    fill
                    sizes="(min-width: 640px) 30vw, 100vw"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                  />
                </span>
                <span className="flex flex-col gap-1">
                  <span className={`font-serif text-2xl ${ink}`}>{book.title}</span>
                  {book.subtitle ? <span className={`text-[17px] leading-relaxed ${soft}`}>{book.subtitle}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function WritingRoom({ latestPosts }: { latestPosts: StudioPost[] }) {
  return (
    <section
      data-home-section="writing"
      aria-labelledby="studio-writing"
      className="bg-[radial-gradient(90%_70%_at_85%_10%,#2a1c10_0%,#0e0b09_65%)] py-20 sm:py-28"
    >
      <div className={`${shell} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="flex flex-col gap-5 lg:col-span-4">
          <h2 id="studio-writing" className={heading}>
            Notes from the build
          </h2>
          <p className={`text-lg leading-relaxed ${soft}`}>What I tried, what held up and how you can do it too.</p>
          <div className="flex flex-col">
            <Link href="/blog" className={textLink}>
              Read all articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/library" className={textLink}>
              Browse the books I learn from <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ul className="border-t border-[#f6ecdd]/15 lg:col-span-8">
          {latestPosts.slice(0, 5).map((post) => (
            <li key={post.slug} className="border-b border-[#f6ecdd]/15">
              <Link
                href={`/blog/${post.slug}`}
                className={`group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 ${focusRing}`}
              >
                <span className={`text-pretty font-serif text-2xl leading-snug ${ink} underline-offset-4 group-hover:underline`}>
                  {post.title}
                </span>
                {post.readingTime ? <span className={`shrink-0 text-base ${soft}`}>{post.readingTime}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ListenButton } from '../ListenButton'
import { articles, books, circlePrice, focusRing, oracleDisclaimer, release, routes, systems } from '../content'

const ink = 'text-[#f6ecdd]'
const soft = 'text-[#d6c6b0]'
const lamp = 'text-[#e3a55b]'
const textLink = `inline-flex min-h-11 items-center gap-2 text-[17px] ${lamp} underline-offset-4 hover:underline focus-visible:outline-[#e3a55b] ${focusRing}`

export function ReleaseRoom() {
  return (
    <section
      aria-labelledby="a-release"
      className="bg-[radial-gradient(120%_80%_at_20%_0%,#2a1c10_0%,#0e0b09_60%)] py-20 sm:py-28"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-20">
        <div className="relative aspect-square w-full overflow-hidden rounded-sm shadow-[0_40px_120px_-40px_rgba(227,165,91,0.45)] lg:w-[46%]">
          <Image
            src={release.imageUrl}
            alt="Cover art for Star Show Us: a violin resting on a sunlit wooden floor"
            fill
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-6 lg:w-[54%]">
          <p className={`text-[17px] ${lamp}`}>{release.kicker}</p>
          <h2 id="a-release" className={`font-serif text-5xl leading-none sm:text-6xl ${ink}`}>
            {release.title}
          </h2>
          <p className={`max-w-xl text-pretty text-[18px] leading-relaxed ${soft}`}>
            Latin progressive house with violin and a little jazz in it. {release.studioNote}
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <ListenButton
              className={`inline-flex min-h-12 items-center gap-3 rounded-full border border-[#e3a55b]/60 px-6 text-[17px] text-[#f6ecdd] transition-colors hover:bg-[#e3a55b]/10 focus-visible:outline-[#e3a55b] ${focusRing}`}
            />
            <span className={`text-[17px] ${soft}`}>{release.duration}</span>
          </div>
          <div className="flex flex-col gap-1 border-t border-[#f6ecdd]/10 pt-6 sm:flex-row sm:gap-8">
            <Link href={routes.music} className={textLink}>
              Browse releases and tracks <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={routes.musicLab} className={textLink}>
              Play the instruments in the Music Lab <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CharacterRoom() {
  return (
    <section aria-labelledby="a-characters" className="bg-[#0e0b09] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm lg:col-span-5 lg:row-span-2">
          <Image
            src="/images/flagship-preview/piano-conductor.png"
            alt="Mini Frank in headphones conducting glowing musical notes across piano keys, a canal and bridge behind him"
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-end gap-6 lg:col-span-6 lg:col-start-7">
          <h2 id="a-characters" className={`text-balance font-serif text-4xl leading-tight sm:text-5xl ${ink}`}>
            The studio has a cast.
          </h2>
          <p className={`max-w-lg text-pretty text-[18px] leading-relaxed ${soft}`}>
            Mini Frank is the small, animated version of me who turns up in the stories and the artwork. FRANK-Ω is
            the robot who keeps him company. They let me tell the work as a world, with a canal outside the window.
          </p>
          <Link href={routes.characters} className={textLink}>
            Meet the characters <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-sm lg:col-span-7 lg:col-start-6">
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

export function BookShelf() {
  return (
    <section
      aria-labelledby="a-books"
      className="bg-[radial-gradient(90%_70%_at_85%_10%,#2a1c10_0%,#0e0b09_65%)] py-20 sm:py-28"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="a-books" className={`max-w-xl text-balance font-serif text-4xl leading-tight sm:text-5xl ${ink}`}>
            Some of it ends up as books.
          </h2>
          <Link href={routes.books} className={textLink}>
            The whole shelf <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid grid-cols-1 items-end gap-10 sm:grid-cols-3 sm:gap-8">
          {books.map((book, index) => (
            <li key={book.href} className={index === 1 ? 'sm:-translate-y-10' : ''}>
              <Link href={book.href} className={`group flex flex-col gap-4 rounded-sm focus-visible:outline-[#e3a55b] ${focusRing}`}>
                <div className="relative aspect-[2/3] overflow-hidden rounded-sm shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                  <Image
                    src={book.cover}
                    alt={book.alt}
                    fill
                    sizes="(min-width: 640px) 30vw, 100vw"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className={`font-serif text-2xl ${ink}`}>{book.title}</span>
                  <span className={`text-[17px] leading-relaxed ${soft}`}>{book.line}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function SystemsRoom() {
  return (
    <section aria-labelledby="a-systems" className="bg-[#0e0b09] py-20 sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 sm:px-8 lg:flex-row lg:gap-16">
        <div className="flex flex-col gap-6 lg:w-5/12">
          <h2 id="a-systems" className={`text-balance font-serif text-4xl leading-tight sm:text-5xl ${ink}`}>
            The same patience goes into the systems.
          </h2>
          <p className={`text-pretty text-[18px] leading-relaxed ${soft}`}>
            My experience at Oracle shaped how I approach architecture. A song starts with a feeling and a useful
            system starts with a problem someone cares about. Both need revising until they hold.
          </p>
          <div className="relative mt-2 aspect-[16/10] overflow-hidden rounded-sm">
            <Image
              src="/images/home/ai-architecture-atelier-v2.webp"
              alt="A detailed architectural model of glass and marble buildings lit with green light on a dark stone table"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="flex flex-col gap-10 lg:w-7/12">
          <ul className="flex flex-col">
            {systems.map((system) => (
              <li key={system.href} className="border-t border-[#f6ecdd]/10 last:border-b">
                <Link
                  href={system.href}
                  className={`group flex flex-col gap-2 py-6 focus-visible:outline-[#e3a55b] ${focusRing}`}
                >
                  <span className={`flex items-center justify-between gap-4 font-serif text-3xl ${ink}`}>
                    {system.title}
                    <ArrowRight className={`h-5 w-5 shrink-0 ${lamp} transition-transform motion-safe:group-hover:translate-x-1`} aria-hidden="true" />
                  </span>
                  <span className={`max-w-xl text-[17px] leading-relaxed ${soft}`}>{system.line}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <h3 className={`text-[17px] ${lamp}`}>Writing from the bench</h3>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {articles.map((article) => (
                <li key={article.href}>
                  <Link href={article.href} className={`flex min-h-11 items-center text-[17px] leading-snug ${ink} underline-offset-4 hover:underline focus-visible:outline-[#e3a55b] ${focusRing}`}>
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export function FounderInvitation() {
  return (
    <section aria-labelledby="a-founders" className="relative isolate overflow-hidden bg-[#0e0b09] py-24 sm:py-32">
      <Image
        src="/images/flagship-preview/brass-wireframe-studio.png"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-[60%_40%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0e0b09_0%,rgba(14,11,9,0.82)_45%,rgba(14,11,9,0.35)_100%)]" />
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 sm:px-8">
        <div className="flex max-w-2xl flex-col gap-6">
          <h2 id="a-founders" className={`text-balance font-serif text-4xl leading-tight sm:text-6xl ${ink}`}>
            If you run a company, come in.
          </h2>
          <p className={`text-pretty text-[18px] leading-relaxed ${soft}`}>
            I also build AI systems inside founders&apos; businesses: the site, the agent harness, the business memory
            and the quality controls around real work. The first step is a short private map of where you are.
          </p>
        </div>
        <div className="flex max-w-3xl flex-col gap-4 rounded-2xl border border-[#f6ecdd]/15 bg-[#0e0b09]/50 p-6 backdrop-blur-xl sm:p-8">
          <Link
            href={routes.start}
            className={`inline-flex min-h-12 w-fit items-center gap-3 rounded-full bg-[#e3a55b] px-7 text-[17px] font-medium text-[#1a120a] transition-colors hover:bg-[#efb974] focus-visible:outline-[#f6ecdd] ${focusRing}`}
          >
            Start here <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <dl className="grid gap-6 pt-2 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt>
                <Link href={routes.founderStack} className={`${textLink} font-medium`}>
                  Founder Stack Map
                </Link>
              </dt>
              <dd className={`text-[17px] leading-relaxed ${soft}`}>
                Ten private questions, about four minutes, no account. The result stays in your browser.
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt>
                <Link href={routes.foundersCircle} className={`${textLink} font-medium`}>
                  Founder&apos;s Circle
                </Link>
              </dt>
              <dd className={`text-[17px] leading-relaxed ${soft}`}>
                Four hours of my time each quarter for consequential decisions. Application only, {circlePrice}.
              </dd>
            </div>
          </dl>
        </div>
        <p className={`max-w-2xl text-[15px] leading-relaxed ${soft}`}>{oracleDisclaimer}</p>
      </div>
    </section>
  )
}

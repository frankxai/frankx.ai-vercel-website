import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ListenButton } from '../ListenButton'
import { articles, books, circlePrice, focusRing, oracleDisclaimer, release, routes, systems } from '../content'

const ring = `focus-visible:outline-[#34d399] ${focusRing}`
const primary = `inline-flex min-h-12 w-fit shrink-0 items-center gap-3 whitespace-nowrap rounded-lg bg-[#10b981] px-6 text-[17px] font-semibold text-[#04130d] transition-colors hover:bg-[#34d399] ${ring}`
const quiet = `inline-flex min-h-11 items-center gap-2 text-[17px] text-[#e4e4e7] underline-offset-4 hover:underline ${ring}`

export function DoorOpening() {
  return (
    <section aria-labelledby="c-title" className="flex min-h-[100svh] items-center bg-[#09090b] pb-12 pt-28 text-[#fafafa] lg:pb-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col gap-7 lg:col-span-7">
          <p className="text-[17px] text-[#34d399]">For founders who want AI inside the business</p>
          <h1 id="c-title" className="text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
            Put AI to work inside your company, with someone who builds.
          </h1>
          <p className="max-w-xl text-pretty text-[18px] leading-relaxed text-[#c4c4cc] sm:text-[19px]">
            You have tried the tools and the work still runs through you. I&apos;m Frank Riemer, a former Oracle AI
            architect in Amsterdam. I build the site, the agent harness, the business memory and the quality controls
            that let AI carry real work.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <Link href={routes.founderStack} className={primary}>
              Map your founder stack <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="text-[15px] leading-relaxed text-[#a1a1aa]">Ten private questions, about four minutes, no account.</p>
          </div>
        </div>
        <figure className="flex flex-col gap-3 lg:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#27272a] lg:aspect-[4/5]">
            <Image
              src="/images/flagship-preview/brass-wireframe-studio.png"
              alt="Mini Frank at a workbench assembling a brass frame from sketches, two small robots helping, an Amsterdam canal at night behind"
              fill
              preload
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[45%_50%]"
            />
          </div>
          <figcaption className="text-[15px] leading-relaxed text-[#a1a1aa]">
            Mini Frank, my animated self, at the bench. I build what I recommend.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

const doorRoutes = [
  {
    title: 'Founder Stack Map',
    href: routes.founderStack,
    terms: 'Free, about four minutes',
    line: 'A private map of where you stand across the five layers. The result stays in your browser.',
  },
  {
    title: 'Start',
    href: routes.start,
    terms: 'Free',
    line: 'Choose the route that matches your current constraint, from first map to a working system.',
  },
  {
    title: "Founder's Circle",
    href: routes.foundersCircle,
    terms: `Application only, ${circlePrice}`,
    line: 'Four hours of my time each quarter for consequential architecture, product and AI decisions.',
  },
] as const

export function DoorRoutes() {
  return (
    <section aria-labelledby="c-routes" className="border-t border-[#27272a] bg-[#09090b] py-20 text-[#fafafa] sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 sm:px-8">
        <h2 id="c-routes" className="max-w-2xl text-balance text-4xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
          Three ways to begin, in order of commitment.
        </h2>
        <ol className="flex flex-col">
          {doorRoutes.map((route) => (
            <li key={route.href} className="border-t border-[#27272a] last:border-b">
              <Link href={route.href} className={`group grid gap-2 py-6 lg:grid-cols-12 lg:items-center lg:gap-8 ${ring}`}>
                <span className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl lg:col-span-4">{route.title}</span>
                <span className="text-[15px] text-[#34d399] lg:col-span-3">{route.terms}</span>
                <span className="text-[17px] leading-relaxed text-[#c4c4cc] lg:col-span-4">{route.line}</span>
                <ArrowRight className="hidden h-5 w-5 justify-self-end text-[#a1a1aa] transition-transform motion-safe:group-hover:translate-x-1 lg:col-span-1 lg:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function DoorTaste() {
  return (
    <section aria-labelledby="c-taste" className="bg-[#f4f4f5] py-20 text-[#09090b] sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 sm:px-8">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2 id="c-taste" className="text-balance text-4xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
            The taste behind the systems comes from making things.
          </h2>
          <p className="text-pretty text-[18px] leading-relaxed text-[#3f3f46]">
            I write songs, books and characters with the same tools I build for clients. It is how I know where AI
            helps and where it flattens the work.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <article className="flex flex-col gap-5 rounded-xl bg-[#09090b] p-5 text-[#fafafa] sm:flex-row sm:items-center sm:p-6 lg:col-span-7">
            <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-lg sm:w-48">
              <Image src={release.imageUrl} alt="Cover art for Star Show Us: a violin on a sunlit wooden floor" fill sizes="(min-width: 640px) 192px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-[15px] text-[#34d399]">{release.kicker}</p>
              <h3 className="text-3xl font-semibold tracking-[-0.02em]">{release.title}</h3>
              <p className="text-[17px] leading-relaxed text-[#c4c4cc]">
                {release.genre.join(', ')} · {release.duration}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <ListenButton
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#3f3f46] px-5 text-[17px] transition-colors hover:border-[#34d399] ${ring}`}
                  iconClassName="h-4 w-4"
                />
                <Link href={routes.music} className={quiet}>
                  All music
                </Link>
              </div>
            </div>
          </article>

          <article className="relative min-h-72 overflow-hidden rounded-xl lg:col-span-5">
            <Image
              src="/images/flagship-preview/mini-frank-likeness.png"
              alt="Character sheet for Mini Frank, shown standing, walking and in several close-up expressions"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[30%_50%]"
            />
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-lg border border-[#fafafa]/30 bg-[#09090b]/55 px-4 py-2 text-[#fafafa] backdrop-blur-md">
              <span className="text-[17px] font-medium">Mini Frank and FRANK-Ω</span>
              <Link href={routes.characters} className={`inline-flex min-h-11 items-center gap-1 text-[17px] text-[#34d399] ${ring}`}>
                Meet them <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="flex flex-col gap-5 lg:col-span-5">
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">Books</h3>
            <ul className="grid grid-cols-3 gap-3">
              {books.map((book) => (
                <li key={book.href}>
                  <Link href={book.href} className={`flex flex-col gap-2 ${ring}`}>
                    <span className="relative block aspect-[2/3] overflow-hidden rounded-md">
                      <Image src={book.cover} alt={book.alt} fill sizes="(min-width: 1024px) 13vw, 30vw" className="object-cover" />
                    </span>
                    <span className="text-[15px] leading-snug">{book.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={routes.books} className={`inline-flex min-h-11 w-fit items-center gap-2 text-[17px] underline-offset-4 hover:underline ${ring}`}>
              The whole shelf <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="flex flex-col gap-5 lg:col-span-7">
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">Systems and writing</h3>
            <ul className="flex flex-col">
              {systems.map((system) => (
                <li key={system.href} className="border-t border-[#d4d4d8]">
                  <Link href={system.href} className={`flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6 ${ring}`}>
                    <span className="shrink-0 text-[19px] font-semibold sm:w-56">{system.title}</span>
                    <span className="text-[17px] leading-relaxed text-[#3f3f46]">{system.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-6">
              {articles.slice(0, 3).map((article) => (
                <li key={article.href}>
                  <Link href={article.href} className={`inline-flex min-h-11 items-center text-[17px] underline underline-offset-4 decoration-[#a1a1aa] hover:decoration-[#09090b] ${ring}`}>
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}

export function DoorClose() {
  return (
    <section aria-labelledby="c-close" className="bg-[#09090b] py-20 text-[#fafafa] sm:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 id="c-close" className="text-balance text-4xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
            Start with the map. It takes about four minutes.
          </h2>
          <p className="text-pretty text-[18px] leading-relaxed text-[#c4c4cc]">
            You answer ten questions privately and see which layer is holding the rest back. From there, the next step
            is your call.
          </p>
          <p className="text-[15px] leading-relaxed text-[#a1a1aa]">{oracleDisclaimer}</p>
        </div>
        <div className="flex flex-col gap-3">
          <Link href={routes.founderStack} className={primary}>
            Map your founder stack <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href={routes.start} className={quiet}>
            See every route
          </Link>
        </div>
      </div>
    </section>
  )
}

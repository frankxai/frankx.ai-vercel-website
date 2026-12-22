import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { articles, books, circlePrice, focusRing, oracleDisclaimer, routes, systems } from '../content'

const ring = `focus-visible:outline-[#047857] ${focusRing}`

type EntryProps = {
  href: string
  title: string
  kind: string
  year: string
  line: string
  image: string
  alt: string
  aspect: string
  className?: string
  sizes: string
  imageClassName?: string
}

function Entry({ href, title, kind, year, line, image, alt, aspect, className = '', sizes, imageClassName = 'object-cover' }: EntryProps) {
  return (
    <li className={className}>
      <Link href={href} className={`group flex flex-col gap-3 ${ring}`}>
        <div className={`relative w-full overflow-hidden bg-[#e4e4df] ${aspect}`}>
          <Image src={image} alt={alt} fill sizes={sizes} className={imageClassName} />
        </div>
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-[#121211] pt-2">
          <span className="font-display text-2xl font-semibold tracking-tight underline-offset-4 group-hover:underline sm:text-3xl">
            {title}
          </span>
          <span className="shrink-0 text-[15px] tabular-nums text-[#4f4f4a]">
            {kind} · {year}
          </span>
        </span>
        <span className="max-w-md text-[17px] leading-relaxed text-[#3a3a36]">{line}</span>
      </Link>
    </li>
  )
}

function SectionHead({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <h2 id={id} className="font-display text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-7xl lg:text-8xl">
        {title}
      </h2>
      <Link href={href} className={`inline-flex min-h-11 items-center gap-1 text-[17px] underline-offset-4 hover:underline ${ring}`}>
        {linkLabel} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

const wrap = 'mx-auto flex max-w-[90rem] flex-col gap-12 px-5 sm:px-8 lg:px-12'

export function CatalogueBooks() {
  const [first, second, third] = books
  return (
    <section id="books" aria-labelledby="b-books" className="scroll-mt-24 bg-[#f3f3f0] py-20 text-[#121211] sm:py-28">
      <div className={wrap}>
        <SectionHead id="b-books" title="Books" href={routes.books} linkLabel="All books" />
        <ul className="grid gap-12 sm:grid-cols-12 sm:gap-8">
          <Entry
            {...first}
            kind="Book"
            image={first.cover}
            aspect="aspect-[2/3]"
            sizes="(min-width: 640px) 45vw, 100vw"
            className="sm:col-span-6 lg:col-span-5"
          />
          <Entry
            {...second}
            kind="Book"
            image={second.cover}
            aspect="aspect-[4/5]"
            sizes="(min-width: 640px) 45vw, 100vw"
            imageClassName="object-cover object-bottom"
            className="sm:col-span-6 sm:mt-32 lg:col-span-4"
          />
          <Entry
            {...third}
            kind="Book"
            image={third.cover}
            aspect="aspect-[2/3]"
            sizes="(min-width: 1024px) 22vw, 100vw"
            className="sm:col-span-5 sm:col-start-4 lg:col-span-3 lg:col-start-auto lg:self-end"
          />
        </ul>
      </div>
    </section>
  )
}

export function CatalogueCharacters() {
  return (
    <section id="characters" aria-labelledby="b-characters" className="scroll-mt-24 bg-[#f3f3f0] pb-20 text-[#121211] sm:pb-28">
      <div className={wrap}>
        <SectionHead id="b-characters" title="Characters" href={routes.characters} linkLabel="Meet them" />
        <ul className="grid gap-12 sm:grid-cols-12 sm:gap-8">
          <Entry
            href={routes.characters}
            title="Mini Frank"
            kind="Character"
            year="2026"
            line="The small, animated version of me who carries the stories and the artwork."
            image="/images/flagship-preview/mini-frank-likeness.png"
            alt="Character sheet for Mini Frank: curly brown hair, beard, black shirt, shown standing, walking and in close-up expressions"
            aspect="aspect-[3/2]"
            sizes="(min-width: 640px) 65vw, 100vw"
            className="sm:col-span-8"
          />
          <Entry
            href={routes.characters}
            title="FRANK-Ω"
            kind="Character"
            year="2026"
            line="A small black robot with blue eyes who keeps Mini Frank company."
            image="/images/mascot/frank-omega-pixar-blue-v1.png"
            alt="FRANK-Ω, a small glossy black robot with large blue eyes, standing on a pedestal with hands on hips"
            aspect="aspect-square"
            sizes="(min-width: 640px) 32vw, 100vw"
            className="sm:col-span-4 sm:self-end"
          />
        </ul>
      </div>
    </section>
  )
}

export function CatalogueSystems() {
  return (
    <section id="systems" aria-labelledby="b-systems" className="scroll-mt-24 border-t border-[#121211] bg-[#f3f3f0] py-20 text-[#121211] sm:py-28">
      <div className={wrap}>
        <div className="flex flex-col gap-4">
          <h2 id="b-systems" className="font-display text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-7xl lg:text-8xl">
            Systems
          </h2>
          <p className="max-w-xl text-[18px] leading-relaxed text-[#3a3a36]">
            Systems have no cover. They are listed by what they do.
          </p>
        </div>
        <ul className="flex flex-col">
          {systems.map((system) => (
            <li key={system.href} className="border-t border-[#121211]/25 last:border-b">
              <Link href={system.href} className={`group grid gap-2 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8 ${ring}`}>
                <span className="font-display text-3xl font-semibold tracking-[-0.03em] underline-offset-[6px] group-hover:underline sm:text-5xl lg:col-span-6">
                  {system.title}
                </span>
                <span className="text-[15px] tabular-nums text-[#4f4f4a] lg:col-span-2">System · {system.year}</span>
                <span className="text-[17px] leading-relaxed text-[#3a3a36] lg:col-span-4">{system.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CatalogueWriting() {
  return (
    <section id="writing" aria-labelledby="b-writing" className="scroll-mt-24 bg-[#f3f3f0] pb-20 text-[#121211] sm:pb-28">
      <div className={`${wrap} lg:flex-row lg:gap-16`}>
        <div className="flex flex-col gap-3 lg:w-5/12">
          <h2 id="b-writing" className="font-display text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-7xl">
            Writing
          </h2>
          <Link href={routes.blog} className={`inline-flex min-h-11 w-fit items-center gap-1 text-[17px] underline-offset-4 hover:underline ${ring}`}>
            Every article <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="flex flex-col lg:w-7/12">
          {articles.map((article) => (
            <li key={article.href} className="border-t border-[#121211]/25">
              <Link href={article.href} className={`flex min-h-14 items-center justify-between gap-4 py-3 text-[19px] underline-offset-4 hover:underline ${ring}`}>
                {article.title}
                <span className="shrink-0 text-[15px] text-[#4f4f4a]">Article</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const founderEntries = [
  {
    title: 'Start here',
    href: routes.start,
    kind: 'Route',
    line: 'Choose the route that matches your current constraint.',
  },
  {
    title: 'Founder Stack Map',
    href: routes.founderStack,
    kind: 'Free, about four minutes',
    line: 'Ten private questions across State, Signal, Systems, Scale and Stewardship. No account.',
  },
  {
    title: "Founder's Circle",
    href: routes.foundersCircle,
    kind: `Application only, ${circlePrice}`,
    line: 'Four hours of my time each quarter for consequential architecture, product and AI decisions.',
  },
] as const

export function CatalogueFounders() {
  return (
    <section id="founders" aria-labelledby="b-founders" className="scroll-mt-24 bg-[#121211] py-20 text-[#f3f3f0] sm:py-28">
      <div className={wrap}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="b-founders" className="max-w-4xl text-balance font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-8xl">
            For founders
          </h2>
          <p className="max-w-md text-[18px] leading-relaxed text-[#c9c9c3]">
            The same studio builds AI systems inside companies. If that is why you are here, these are the ways in.
          </p>
        </div>
        <ul className="flex flex-col">
          {founderEntries.map((entry, i) => (
            <li key={entry.href} className="border-t border-[#f3f3f0]/30 last:border-b">
              <Link
                href={entry.href}
                className={`group grid gap-2 py-7 lg:grid-cols-12 lg:items-baseline lg:gap-8 focus-visible:outline-[#34d399] ${focusRing}`}
              >
                <span
                  className={`font-display text-3xl font-semibold tracking-[-0.03em] underline-offset-[6px] group-hover:underline sm:text-5xl lg:col-span-5 ${i === 0 ? 'text-[#34d399]' : ''}`}
                >
                  {entry.title}
                </span>
                <span className="text-[15px] text-[#b5b5ae] lg:col-span-3">{entry.kind}</span>
                <span className="text-[17px] leading-relaxed text-[#d8d8d2] lg:col-span-4">{entry.line}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="max-w-2xl text-[15px] leading-relaxed text-[#b5b5ae]">{oracleDisclaimer}</p>
      </div>
    </section>
  )
}

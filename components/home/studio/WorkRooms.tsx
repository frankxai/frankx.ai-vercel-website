import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import BookJacket from '@/app/books/components/BookJacket'
import { ACOS_SURFACE } from '@/lib/acos/public-surface'
import { BlueprintSheet } from './BlueprintSheet'
import { ListenButton } from './ListenButton'
import { amberLink, focusRing, heading, ink, lamp, shell, signal, soft, textLink } from './style'
import type { StudioBook, StudioPost, StudioTrack } from './types'

const systems = [
  {
    href: '/acos',
    title: 'Agentic Creator OS',
    line: `The Claude Code setup I build with: ${ACOS_SURFACE.skills} skills and ${ACOS_SURFACE.commands} commands, open source under Apache 2.0.`,
  },
  {
    href: '/ai-architecture',
    title: 'AI architecture hub',
    line: 'Starter code for a retrieval app and an agent team, with diagrams showing what each component does.',
  },
  {
    href: '/products',
    title: 'Free code, guides and books',
    line: 'What you can use today, with kits still in development listed separately.',
  },
]

const releaseMeta = ['Latin progressive house', 'Violin and jazz', '4:26']

const studioProfile = [
  { label: 'Base', value: 'Amsterdam' },
  { label: 'Background', value: 'Former Oracle AI Architect' },
  { label: 'Focus', value: 'AI systems, books and music' },
]

export function SystemsRoom() {
  return (
    <section
      data-home-section="systems"
      aria-labelledby="studio-systems"
      className="bg-[radial-gradient(100%_65%_at_75%_0%,#0d2119_0%,#0a0a0b_62%)] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-16 lg:gap-20`}>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="studio-systems" className={heading}>
              How the AI Architect designs a system
            </h2>
            <p className={`text-pretty text-lg leading-relaxed ${soft}`}>
              You describe the work as it happens today. The AI Architect assigns each step to a person, to ordinary
              software or to an AI agent. An agent gets a step only when it needs judgment over messy input, and
              anything that sends, publishes, pays or deletes waits for a person.
            </p>
            <p className={`text-pretty text-lg leading-relaxed ${soft}`}>
              Our signature advisory work, Build Your AI Team, works alongside the tools you already pay for from
              Anthropic, OpenAI, Google, xAI, Cloudflare, Vercel, Linear, T3 Code and Cursor. It prefers the simplest
              design that holds up, matching Anthropic&apos;s guidance in{' '}
              <a
                href="https://www.anthropic.com/research/building-effective-agents"
                className={`underline underline-offset-4 ${ink} ${focusRing}`}
              >
                Building effective agents
              </a>
              .
            </p>
          </div>
          <div className="lg:col-span-7">
            <BlueprintSheet />
          </div>
        </div>

        <ul className="grid border-t border-white/15 lg:grid-cols-3 lg:gap-12">
          {systems.map((system) => (
            <li key={system.href} className="border-b border-white/15 lg:border-b-0">
              <Link href={system.href} className={`group flex h-full flex-col gap-2 py-7 ${focusRing}`}>
                <span className={`flex items-center justify-between gap-4 font-serif text-2xl sm:text-[1.7rem] ${ink}`}>
                  {system.title}
                  <ArrowRight
                    className={`h-5 w-5 shrink-0 ${signal} transition-transform duration-200 motion-safe:group-hover:translate-x-1`}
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
    <section
      data-home-section="release"
      aria-labelledby="studio-release"
      className="border-t border-white/10 bg-[radial-gradient(85%_60%_at_22%_50%,#21160d_0%,#0a0a0b_68%)] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-20`}>
        <div className="relative aspect-square w-full overflow-hidden rounded-[6px] border border-[#e9b06a]/20 shadow-[0_40px_120px_-40px_rgba(233,176,106,0.42)] lg:w-[46%]">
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
          <ul className="flex flex-wrap gap-2" aria-label="Track details">
            {releaseMeta.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[#e9b06a]/30 bg-[#e9b06a]/[0.06] px-3.5 py-1 text-base text-[#f0d3ae]"
              >
                {item}
              </li>
            ))}
          </ul>
          <p className={`max-w-xl text-pretty text-lg leading-relaxed ${soft}`}>
            Original studio production blending acoustic violin, jazz harmony and driving club percussion. Listen in
            your browser or explore the playable Music Lab instruments.
          </p>
          <ListenButton
            track={featuredTrack}
            className={`inline-flex min-h-[3.25rem] items-center gap-3 rounded-full bg-[#e9b06a] px-7 text-lg font-medium text-[#1a120a] transition-colors hover:bg-[#f4c588] ${focusRing}`}
          />
          <div className="flex flex-col gap-x-8 gap-y-1 pt-2 sm:flex-row">
            <Link href="/music" className={amberLink}>
              Listen to more music <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/music-lab" className={amberLink}>
              Open the Music Lab instruments <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
      className="border-t border-white/10 bg-[#0a0a0b] py-20 sm:py-28"
    >
      <div className={`${shell} grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12`}>
        <div className="flex flex-col gap-6 lg:col-span-5 lg:row-span-2">
          <figure className="flex flex-col gap-3">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#111315]">
              <Image
                src="/images/home/frank-founder-studio.webp"
                alt="Frank Riemer wearing a dark blazer in warm evening light"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover object-top"
              />
            </div>
            <figcaption className={`text-base ${soft}`}>
              Frank Riemer, AI Architect, musician and founder in Amsterdam.
            </figcaption>
          </figure>
          <dl className="divide-y divide-white/10 border-y border-white/10">
            {studioProfile.map((row) => (
              <div key={row.label} className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className={`text-base ${soft}`}>{row.label}</dt>
                <dd className={`text-base font-medium ${ink}`}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col justify-end gap-6 lg:col-span-6 lg:col-start-7">
          <h2 id="studio-cast" className={heading}>
            Frank, Mini Frank and FRANK-Ω
          </h2>
          <p className={`max-w-lg text-pretty text-lg leading-relaxed ${soft}`}>
            Mini Frank is an illustrated counterpart built from my own photos and paired with studio companions to draft
            architecture stories, guides and build logs. The storyboard guide documents the method: a character sheet
            for likeness, one action per frame, phone-size review and six prompts to adapt. FRANK-Ω is the second
            character, drawn as my digital twin.
          </p>
          <div className="flex flex-col">
            <Link href="/frankx" className={textLink}>
              Meet FRANK-Ω <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/guides/mini-me-storyboard" className={textLink}>
              Read the storyboard guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/frank-riemer" className={textLink}>
              About Frank Riemer <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <figure className="flex flex-col gap-3 lg:col-span-7 lg:col-start-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-[#111315]">
            <Image
              src="/images/home/amsterdam-blueprint-crew.webp"
              alt="Mini Frank with a copper robot, a white robot and a red lobster drafting a stone bridge blueprint beside an Amsterdam canal at twilight"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className={`text-base ${soft}`}>
            Mini Frank and the Amsterdam crew sketching a bridge blueprint at twilight. Conceptual studio artwork.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

// Three distinct visual treatments: obsidian-teal cloth, illustrated lamp art, and oxblood cloth.
const SHELF = ['golden-age-of-intelligence', 'the-wordless-laws-book-two', 'love-and-poetry', 'fable']

export function BookShelf({ books }: { books: StudioBook[] }) {
  const chosen = SHELF.flatMap((slug) => books.filter((book) => book.slug === slug))
  const shelf = [...chosen, ...books.filter((book) => !chosen.includes(book))].slice(0, 3)

  return (
    <section
      data-home-section="books"
      aria-labelledby="studio-books"
      className="border-t border-white/10 bg-[#0a0a0b] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-12`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h2 id="studio-books" className={heading}>
              Books you can read online
            </h2>
            <p className={`max-w-lg text-lg leading-relaxed ${soft}`}>
              Essays on intelligence and creative work, poetry and fiction. Every published chapter is free in your
              browser with no account needed.
            </p>
          </div>
          <Link href="/books" className={textLink}>
            See all books <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {shelf.map((book) => (
            <li key={book.slug}>
              <Link href={`/books/${book.slug}`} className={`group flex flex-col gap-5 ${focusRing}`}>
                <div className="pb-2 pr-2 transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5">
                  <BookJacket book={book} />
                </div>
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
      className="border-t border-white/10 bg-[radial-gradient(90%_70%_at_85%_10%,#0c1f19_0%,#0a0a0b_65%)] py-20 sm:py-28"
    >
      <div className={`${shell} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="flex flex-col gap-5 lg:col-span-4">
          <h2 id="studio-writing" className={heading}>
            Reference architectures, monographs and essays
          </h2>
          <p className={`text-lg leading-relaxed ${soft}`}>
            Agent architecture, published prices, evaluation receipts and the tools behind each production build.
          </p>
          <div className="flex flex-col">
            <Link href="/blog" className={textLink}>
              Read all articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/library" className={textLink}>
              Browse the book reviews <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ul className="border-t border-white/15 lg:col-span-8">
          {latestPosts.slice(0, 5).map((post) => (
            <li key={post.slug} className="border-b border-white/15">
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

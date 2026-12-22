import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'

import BookJacket from '@/app/books/components/BookJacket'
import { getBookBySlug, getPublishedBooks } from '@/app/books/lib/books-registry'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import rawProducts from '@/data/products.json'
import { ACOS_REPO, ACOS_SURFACE } from '@/lib/acos/public-surface'

interface CatalogRecord {
  id: string
  slug: string
  name: string
  headline: string
  brand?: string
  offer?: { ctaPrimary?: string; ctaPrimaryHref?: string }
  pricing?: { tiers?: { ctaHref?: string }[] }
}

/** Records a visitor can use today. Everything else stays off the InStock schema. */
const LIVE_PUBLIC_SLUGS = new Set([
  'soulbook',
  'vibe-os',
  'love-and-poetry',
  'spartan-mindset',
  'self-development',
  'imagination',
  'manifestation',
  'golden-age',
  'reality-architect-os',
])

/** Applications with a working form. A record that only says "apply" is still planned. */
const OPEN_APPLICATION_SLUGS = new Set(['founders-circle'])

const BOOK_SLUGS = [
  'golden-age',
  'love-and-poetry',
  'spartan-mindset',
  'self-development',
  'imagination',
  'manifestation',
]

const TOOLS = [
  {
    id: 'reality-architect-os',
    name: 'Reality Architect OS',
    kind: 'Repository',
    body: 'An open method for giving AI agents your goals and context in files you own. Includes the reality.md template and guides to a memory vault and a first agent.',
    href: 'https://github.com/frankxai/realityarchitect',
    action: 'Open the repository',
  },
  {
    id: 'creators-soulbook',
    name: 'The Creator’s Soulbook',
    kind: 'Browser workbook',
    body: 'Score seven areas of your life, write down goals and reflections, then export the whole thing as a Markdown file.',
    href: '/soulbook/vault',
    action: 'Open the workbook',
  },
  {
    id: 'vibe-os',
    name: 'Vibe OS',
    kind: 'Guide',
    body: 'Log your energy from 1 to 5 for a week, find the hours when you make your best work, and protect one of them.',
    href: '/products/vibe-os/docs',
    action: 'Read the guide',
  },
]

const FOCUS =
  'outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'

// The Arcanea record belongs to its own site.
const catalog = (rawProducts as CatalogRecord[]).filter((product) => product.brand !== 'arcanea')

function isApplication(product: CatalogRecord) {
  return OPEN_APPLICATION_SLUGS.has(product.slug)
}

function isWaitlist(product: CatalogRecord) {
  const tiers = product.pricing?.tiers ?? []
  const allTiersWaitlist =
    tiers.length > 0 && tiers.every((tier) => tier.ctaHref?.startsWith('/waitlist'))
  return (
    allTiersWaitlist ||
    /waitlist|launch list/i.test(product.offer?.ctaPrimary ?? '') ||
    Boolean(product.offer?.ctaPrimaryHref?.startsWith('/waitlist'))
  )
}

const available = catalog.filter(
  (product) => LIVE_PUBLIC_SLUGS.has(product.slug) && !isWaitlist(product)
)
// This record's page redirects to /acos, which already leads the shelf.
const REDIRECTED_SLUG = 'agentic-creator-os'
const planned = catalog.filter(
  (product) =>
    !available.includes(product) && !isApplication(product) && product.slug !== REDIRECTED_SLUG
)
const books = BOOK_SLUGS.flatMap((slug) => getBookBySlug(slug) ?? [])
const bookCount = getPublishedBooks().length

// Price and stock are published only for what a visitor can use now.
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Free books, tools and open-source code by Frank Riemer',
  numberOfItems: available.length,
  itemListElement: available.map((product, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Product',
      name: getBookBySlug(product.slug)?.title ?? product.name,
      description: product.headline,
      url: `https://www.frankx.ai/products/${product.slug}`,
      sku: product.id,
      offers: {
        '@type': 'Offer',
        price: 0,
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    },
  })),
}

export default function ProductsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="relative min-h-screen bg-[#0a0a0b]">
        <section className="pb-14 pt-32 md:pb-20">
          <div className="mx-auto max-w-6xl px-6">
            <h1 className="max-w-4xl text-balance font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
              Take the system I build with. It’s free.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              Open-source code, a workbook, a guide and {bookCount} books you can open today. Kits I
              am still building are listed at the end.
            </p>
          </div>
        </section>

        <section aria-labelledby="acos-title" className="pb-20 md:pb-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-10 rounded-3xl border border-emerald-400/25 bg-[#111318] p-7 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14">
              <div>
                <h2
                  id="acos-title"
                  className="font-display text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl"
                >
                  Agentic Creator OS
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  The skills, agents and commands I build with, packaged for Claude Code. Clone the
                  repository, preview what the installer will write, then make it yours.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <TrackedLink
                    href={ACOS_REPO}
                    eventName="product_free_access_click"
                    eventProperties={{ productId: 'acos-open-source' }}
                    className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-400 px-6 text-sm font-semibold text-black transition-colors hover:bg-emerald-300 ${FOCUS}`}
                  >
                    Get the code
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                  <TrackedLink
                    href="/acos"
                    eventName="product_explore_click"
                    eventProperties={{ productId: 'acos-open-source' }}
                    className={`inline-flex min-h-[48px] items-center rounded-xl border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:border-white/35 ${FOCUS}`}
                  >
                    See how it works
                  </TrackedLink>
                </div>
              </div>
              <div className="min-w-0">
                <dl className="grid grid-cols-3 gap-4 border-b border-white/10 pb-6">
                  {[
                    [ACOS_SURFACE.skills, 'skills'],
                    [ACOS_SURFACE.commands, 'commands'],
                    [ACOS_SURFACE.hooks, 'hooks'],
                  ].map(([count, label]) => (
                    <div key={label} className="flex flex-col-reverse">
                      <dt className="text-sm text-slate-400">{label}</dt>
                      <dd className="font-display text-3xl font-bold tabular-nums text-white sm:text-4xl">
                        {count}
                      </dd>
                    </div>
                  ))}
                </dl>
                <pre
                  tabIndex={0}
                  role="region"
                  aria-label="Install commands"
                  className={`mt-6 overflow-x-auto rounded-lg font-mono text-[13px] leading-7 text-emerald-200 ${FOCUS}`}
                >
                  <code>
                    {`git clone ${ACOS_REPO}
cd agentic-creator-os
./install.sh --dry-run --platform=claude`}
                  </code>
                </pre>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  {ACOS_SURFACE.license}. Counted by the repository’s own check on{' '}
                  {ACOS_SURFACE.countedOn}.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="tools-title" className="pb-20 md:pb-28">
          <div className="mx-auto max-w-6xl px-6">
            <h2
              id="tools-title"
              className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl"
            >
              Use these today
            </h2>
            <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
              {TOOLS.map((tool) => (
                <li
                  key={tool.id}
                  className="grid gap-x-10 gap-y-3 py-7 md:grid-cols-[16rem_1fr_auto] md:items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-white">{tool.name}</h3>
                    <p className="mt-1 text-sm text-slate-400">{tool.kind}</p>
                  </div>
                  <p className="max-w-xl text-base leading-relaxed text-slate-300">{tool.body}</p>
                  <TrackedLink
                    href={tool.href}
                    eventName="product_free_access_click"
                    eventProperties={{ productId: tool.id }}
                    className={`group inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm font-semibold text-emerald-300 transition-colors hover:text-emerald-200 ${FOCUS}`}
                  >
                    {tool.action}
                    <ArrowRight
                      className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="books-title" className="pb-20 md:pb-28">
          <div className="mx-auto max-w-6xl px-6">
            <h2
              id="books-title"
              className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl"
            >
              Books to read online
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
              Every published chapter opens in the browser, with no account.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
              {books.map((book) => (
                <li key={book.slug}>
                  <TrackedLink
                    href={`/books/${book.slug}`}
                    eventName="product_free_access_click"
                    eventProperties={{ productId: `book-${book.slug}` }}
                    className={`group block rounded-xl ${FOCUS}`}
                  >
                    <BookJacket book={book} />
                    <h3 className="mt-5 text-base font-semibold leading-snug text-white transition-colors group-hover:text-emerald-200">
                      {book.title}
                    </h3>
                  </TrackedLink>
                </li>
              ))}
            </ul>
            <TrackedLink
              href="/books"
              eventName="product_explore_click"
              eventProperties={{ productId: 'books' }}
              className={`mt-10 inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm font-semibold text-emerald-300 transition-colors hover:text-emerald-200 ${FOCUS}`}
            >
              See all {bookCount} books
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
          </div>
        </section>

        <section aria-labelledby="circle-title" className="border-y border-white/10 bg-[#111318]">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[1fr_auto] md:items-center md:py-20">
            <div>
              <h2
                id="circle-title"
                className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl"
              >
                Bring me the decision you keep postponing
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Founder’s Circle gives you four hours of my time each quarter, a written brief on
                what to do and what to leave, and direct email in between. €2,997 per quarter. I read
                every application myself.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <TrackedLink
                href="/founders-circle/apply"
                eventName="product_application_click"
                eventProperties={{ productId: 'founders-circle-guild' }}
                className={`inline-flex min-h-[48px] items-center rounded-xl bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-slate-200 ${FOCUS}`}
              >
                Apply for the Circle
              </TrackedLink>
              <TrackedLink
                href="/founders-circle"
                eventName="product_explore_click"
                eventProperties={{ productId: 'founders-circle-guild' }}
                className={`inline-flex min-h-[48px] items-center rounded-xl border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:border-white/35 ${FOCUS}`}
              >
                What’s included
              </TrackedLink>
            </div>
          </div>
        </section>

        <section aria-labelledby="planned-title" className="py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2
                  id="planned-title"
                  className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl"
                >
                  Still in the workshop
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
                  These kits are planned and cannot be bought yet. Join one launch list and I will
                  write when something is ready.
                </p>
              </div>
              <TrackedLink
                href="/waitlist"
                eventName="product_waitlist_click"
                eventProperties={{ productId: 'launch-list' }}
                className={`inline-flex min-h-[48px] items-center rounded-xl border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:border-white/35 ${FOCUS}`}
              >
                Join the launch list
              </TrackedLink>
            </div>
            <details className="group mt-8 border-y border-white/10">
              <summary
                className={`flex min-h-[60px] cursor-pointer list-none items-center justify-between rounded-md text-base font-medium text-white [&::-webkit-details-marker]:hidden ${FOCUS}`}
              >
                See all {planned.length} planned kits
                <ChevronDown
                  className="h-5 w-5 text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <ul className="grid gap-x-10 pb-6 sm:grid-cols-2">
                {planned.map((product) => (
                  <li key={product.id} className="border-t border-white/[0.07]">
                    <TrackedLink
                      href={`/products/${product.slug}`}
                      eventName="product_explore_click"
                      eventProperties={{ productId: product.id }}
                      className={`block rounded-md py-4 text-slate-200 transition-colors hover:text-white ${FOCUS}`}
                    >
                      <span className="block text-[15px] font-medium">{product.name}</span>
                      <span className="mt-1 block text-sm text-slate-400">{product.headline}</span>
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>
      </main>
    </>
  )
}

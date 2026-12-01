/**
 * Prompt Library — live page reading from the frankxai/prompt-library GitHub corpus.
 *
 * Server component. All data flows through `getLivePatterns()` which caches
 * via Next.js `fetch` revalidation (1h). No client-side fetches.
 *
 * Filter state lives in URL search params so the page is shareable + indexable:
 *   ?lane=claude|gpt|gemini|oss|cross-lab|all
 *   ?category=analyze|create|extract|summarize|answer|...
 *   ?q=<substring>
 *   ?page=<1+>
 */
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { EmailSignup } from '@/components/email-signup'

import { getLivePatterns } from '@/lib/prompt-hub/fetch-library'
import { featuredPrompts, promptLibraryFaqs } from '@/lib/prompt-hub/featured'
import type { Category, Lane, Pattern } from '@/lib/prompt-hub/types'

const artwork = '/images/blog/prompt-engineering-mastery-workshop-hero-v8.jpg'
const description = 'Browse the FrankX AI prompt library. Customize reusable prompts for Claude, GPT, Gemini and open-source models, and inspect examples, licenses and evaluation status.'

export const metadata: Metadata = {
  title: 'AI Prompt Library — Reusable Prompts for Claude, GPT and Gemini',
  description,
  alternates: { canonical: 'https://www.frankx.ai/prompt-library' },
  openGraph: {
    images: [{ url: artwork, alt: 'FrankX prompt engineering studio' }],
    title: 'AI Prompt Library — FrankX',
    description,
    url: 'https://www.frankx.ai/prompt-library',
    type: 'website',
  },
}

const PAGE_SIZE = 24

const LANE_OPTIONS: Array<{ id: Lane | 'all'; label: string }> = [
  { id: 'all', label: 'All lanes' },
  { id: 'claude', label: 'Claude' },
  { id: 'gpt', label: 'GPT' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'oss', label: 'OSS' },
  { id: 'cross-lab', label: 'Cross-lab' },
]

const CATEGORY_OPTIONS: Array<{ id: Category | 'all'; label: string }> = [
  { id: 'all', label: 'All categories' },
  { id: 'analyze', label: 'Analyze' },
  { id: 'create', label: 'Create' },
  { id: 'extract', label: 'Extract' },
  { id: 'summarize', label: 'Summarize' },
  { id: 'answer', label: 'Answer' },
  { id: 'audit', label: 'Audit' },
  { id: 'check', label: 'Check' },
  { id: 'compare', label: 'Compare' },
  { id: 'improve', label: 'Improve' },
  { id: 'write', label: 'Write' },
  { id: 'rate', label: 'Rate' },
  { id: 'introspect', label: 'Introspect' },
  { id: 'profile', label: 'Profile' },
]

const LANE_COLORS: Record<Lane, string> = {
  claude: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  gpt: 'border-teal-500/40 bg-teal-500/10 text-teal-300',
  gemini: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
  oss: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
  'cross-lab': 'border-slate-500/40 bg-slate-500/10 text-slate-300',
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function PromptLibraryPage(props: {
  searchParams: SearchParams
}) {
  const raw = await props.searchParams
  const params = {
    lane: first(raw.lane),
    category: first(raw.category),
    q: first(raw.q),
    page: first(raw.page),
  }
  const lane = normalizeLane(params.lane)
  const category = normalizeCategory(params.category)
  const query = (params.q ?? '').trim()
  const requested = Number(params.page)
  const requestedPage = Number.isSafeInteger(requested) ? Math.max(1, requested) : 1

  const snapshot = await getLivePatterns()
  const allPatterns = snapshot.patterns

  const filtered = allPatterns.filter((p) => {
    if (lane !== 'all' && p.frontmatter.lane !== lane) return false
    if (category !== 'all' && p.frontmatter.category !== category) return false
    if (query) {
      const needle = query.toLowerCase()
      const hay = `${p.frontmatter.title} ${p.frontmatter.description} ${p.frontmatter.id} ${p.frontmatter.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageStart = (page - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const jsonLd = buildJsonLd(pageItems, promptLibraryFaqs)
  const availableFeatured = featuredPrompts.filter((item) => allPatterns.some((pattern) => pattern.frontmatter.id === item.id))
  const filtersActive = lane !== 'all' || category !== 'all' || query.length > 0

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <article className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <header className="relative mb-12 isolate overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0b]">
          <div className="relative aspect-[16/7] sm:absolute sm:inset-y-0 sm:right-0 sm:aspect-auto sm:w-3/5">
            <Image src={artwork} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 640px) 60vw, 100vw" className="object-cover object-[70%_48%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] to-transparent sm:bg-gradient-to-r" />
          </div>
          <div className="relative p-6 pt-2 sm:min-h-[24rem] sm:p-12 lg:p-14">
            <div className="max-w-xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                FrankX · Open-source library
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">AI Prompt Library</h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-slate-200 sm:text-lg">
                Start with a reusable prompt for your task. Add your own input, see exactly what you are sending, and check the example, source, and evaluation.
              </p>
              <a href="#browse-prompts" className="mt-6 inline-flex rounded-full bg-emerald-300 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300">
                Browse prompts
              </a>
            </div>
          </div>
        </header>

        {snapshot.source === 'snapshot' && allPatterns.length > 0 && (
          <p className="mb-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200">
            Live refresh is paused, so this page shows the last synced catalog snapshot
            ({allPatterns.length} patterns). Pattern pages still work; the{' '}
            <a href={snapshot.repoUrl} className="underline underline-offset-4">source repository</a>{' '}
            is authoritative.
          </p>
        )}

        {!filtersActive && page === 1 && availableFeatured.length > 0 && (
          <section aria-labelledby="start-with-a-task" className="mb-14">
            <h2 id="start-with-a-task" className="text-2xl font-semibold tracking-tight text-white">Start with a task</h2>
            <div className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-slate-700 bg-slate-700 sm:grid-cols-2">
              {availableFeatured.map((item) => (
                <div key={item.id} className="bg-slate-900 p-5 sm:p-6">
                  <h3 className="text-lg font-semibold text-white">
                    <Link href={`/prompt-library/${item.id}`} className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300">{item.title}</Link>
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">{item.task}</p>
                  <p className="mt-4 border-l border-emerald-400/60 pl-3 text-sm leading-relaxed text-slate-300">{item.input}</p>
                  <Link href={`/prompt-library/${item.id}?tab=examples`} className="mt-4 inline-block text-sm font-medium text-emerald-300 underline underline-offset-4 hover:text-emerald-200">See worked example</Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="browse-prompts" aria-labelledby="browse-heading" className="mb-8 scroll-mt-24 space-y-5">
          <div>
            <h2 id="browse-heading" className="text-2xl font-semibold tracking-tight text-white">Browse by model family or task</h2>
            {allPatterns.length > 0 && (
              <p className="mt-2 text-sm text-slate-300">
                {filtered.length} of {allPatterns.length} {allPatterns.length === 1 ? 'pattern' : 'patterns'} shown. Evaluation status appears on each pattern.
              </p>
            )}
          </div>
          <SearchForm currentQuery={query} currentLane={lane} currentCategory={category} />
          <FilterRow label="Model family" options={LANE_OPTIONS} activeId={lane} param="lane" current={params} />
          <FilterRow label="Task" options={CATEGORY_OPTIONS} activeId={category} param="category" current={params} />
          {filtersActive && (
            <Link href="/prompt-library#browse-prompts" className="inline-block text-sm text-emerald-300 hover:text-emerald-200">Reset filters</Link>
          )}
        </section>

        {/* Grid */}
        {allPatterns.length === 0 ? (
          <p className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-200">
            The catalog is temporarily unavailable. <a href={snapshot.repoUrl} className="underline underline-offset-4">Browse the source repository</a>.
          </p>
        ) : pageItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
            <p className="mb-3 text-base text-slate-300">No patterns match the current filters.</p>
            <Link href="/prompt-library" className="text-sm font-medium text-emerald-400 hover:text-emerald-300">
              Reset filters →
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((p) => (
              <PatternCard key={p.frontmatter.id} pattern={p} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-12 flex items-center justify-center gap-2 text-sm"
          >
            {page > 1 && (
              <Link
                href={buildPageUrl({ ...params, page: String(page - 1) })}
                className="rounded-md border border-slate-800 bg-slate-900/40 px-3 py-2 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                ← Previous
              </Link>
            )}
            <span className="px-3 py-2 text-slate-400">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={buildPageUrl({ ...params, page: String(page + 1) })}
                className="rounded-md border border-slate-800 bg-slate-900/40 px-3 py-2 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                Next →
              </Link>
            )}
          </nav>
        )}

        <section aria-labelledby="prompt-faq" className="mt-16 grid gap-8 border-t border-slate-700 pt-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="prompt-faq" className="text-2xl font-semibold tracking-tight text-white">Using the library</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">Go deeper with the <Link href="/blog/claude-fable-5-prompting-guide" className="text-emerald-300 underline underline-offset-4">FrankX prompting field guide</Link> or see <Link href="/prompts" className="text-emerald-300 underline underline-offset-4">how the Prompt Hub works</Link>.</p>
          </div>
          <div className="divide-y divide-slate-700">
            {promptLibraryFaqs.map((faq) => (
              <details key={faq.question} className="py-4 first:pt-0">
                <summary className="cursor-pointer text-sm font-semibold text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400">{faq.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="creator-vault" className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-900/50 p-5 sm:p-6">
          <div>
            <h2 id="creator-vault" className="text-lg font-semibold text-white">Creator Prompt Vault</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-300">Preview the planned collection for writing, music, and AI architecture. The launch list is free.</p>
          </div>
          <Link href="/products/prompt-vault" className="text-sm font-semibold text-emerald-300 underline underline-offset-4 hover:text-emerald-200">Preview the collection</Link>
        </section>

        {/* Capture */}
        <section className="mt-20 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">New patterns land here first</h2>
          <p className="mt-2 max-w-xl text-sm text-slate-400">
            Get FrankX updates on reusable prompts, new examples, and practical AI workflows.
          </p>
          <EmailSignup
            listType="newsletter"
            compact
            placeholder="you@example.com"
            buttonText="Get pattern updates"
            className="mt-4 max-w-md"
          />
        </section>

        {/* Footer */}
        <footer className="mt-20 border-t border-slate-800 pt-10 text-sm text-slate-400">
          <p className="mb-2">
            Corpus repo:{' '}
            <a
              href={snapshot.repoUrl}
              className="font-mono text-emerald-400 hover:text-emerald-300"
              rel="noreferrer noopener"
            >
              frankxai/prompt-library
            </a>
          </p>
          <p className="mb-2">
            Contribute: open a PR against{' '}
            <code className="font-mono text-emerald-300">prompts/&lt;id&gt;/pattern.md</code> using the
            schema in <code className="font-mono">lib/prompt-hub/types.ts</code>.
          </p>
          <p>
            Inspired by Fabric (Daniel Miessler, MIT) · awesome-claude-prompts (MIT) ·
            awesome-chatgpt-prompts (CC0). Evaluation results are shown where recorded.
          </p>
        </footer>
      </article>
    </main>
  )
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

function PatternCard({ pattern }: { pattern: Pattern }) {
  const fm = pattern.frontmatter
  return (
    <Link
      href={`/prompt-library/${fm.id}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900/60"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold leading-snug text-white">
          {fm.title}
        </h3>
        <RedTeamDot pattern={pattern} />
      </div>

      <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-400">
        {fm.description}
      </p>

      <div className="mt-auto space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge className={LANE_COLORS[fm.lane]}>{fm.lane}</Badge>
          <Badge className="border-slate-700 bg-slate-900/60 text-slate-300">
            {fm.category}
          </Badge>
          <ProvenanceBadge pattern={pattern} />
        </div>
        <EvalBar pattern={pattern} />
      </div>
    </Link>
  )
}

function Badge({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${className}`}
    >
      {children}
    </span>
  )
}

function ProvenanceBadge({ pattern }: { pattern: Pattern }) {
  const src = pattern.frontmatter.provenance.source
  const label =
    src === 'fabric'
      ? 'fabric'
      : src === 'awesome-chatgpt-prompts'
      ? 'awesome-gpt'
      : src === 'awesome-claude-prompts'
      ? 'awesome-claude'
      : src === 'original'
      ? 'original'
      : src === 'harvested-from-paper'
      ? 'paper'
      : src === 'lab-docs'
      ? 'lab-docs'
      : 'manual'
  return (
    <Badge className="border-slate-700/60 bg-slate-900/40 text-slate-400">
      ↗ {label}
    </Badge>
  )
}

function RedTeamDot({ pattern }: { pattern: Pattern }) {
  const rt = pattern.frontmatter.red_team
  const colors = { pass: 'bg-emerald-400', warn: 'bg-amber-400', fail: 'bg-rose-500', pending: 'bg-slate-500' }
  const status = rt?.status ?? 'pending'
  const color = colors[status]
  const scope = rt?.probes_static ? 'Static review' : 'Red team'
  const title = `${scope}: ${status}`
  return (
    <span
      title={title}
      aria-label={title}
      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${color}`}
    />
  )
}

function EvalBar({ pattern }: { pattern: Pattern }) {
  const ev = pattern.frontmatter.eval
  if (!ev) {
    return (
      <p className="text-[11px] uppercase tracking-wider text-slate-400">
        No model evaluation recorded
      </p>
    )
  }
  const pct = Math.max(0, Math.min(100, (ev.score / 5) * 100))
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-wider">
        <span className="text-slate-400">Eval score</span>
        <span className="font-mono text-emerald-300">{ev.score.toFixed(1)} / 5</span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
        <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

function FilterRow<T extends string>({
  label,
  options,
  activeId,
  param,
  current,
}: {
  label: string
  options: Array<{ id: T; label: string }>
  activeId: T
  param: 'lane' | 'category'
  current: Record<string, string | undefined>
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isActive = opt.id === activeId
          const next: Record<string, string | undefined> = {
            ...current,
            [param]: opt.id === 'all' ? undefined : (opt.id as string),
            page: undefined,
          }
          return (
            <Link
              key={opt.id}
              href={buildPageUrl(next)}
              className={
                isActive
                  ? 'rounded-full border border-emerald-500/60 bg-emerald-500/15 px-3 py-1 text-sm font-medium text-emerald-300'
                  : 'rounded-full border border-slate-800 bg-slate-900/40 px-3 py-1 text-sm text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }
            >
              {opt.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function SearchForm({
  currentQuery,
  currentLane,
  currentCategory,
}: {
  currentQuery: string
  currentLane: Lane | 'all'
  currentCategory: Category | 'all'
}) {
  return (
    <form
      action="/prompt-library"
      method="get"
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label
          htmlFor="prompt-search"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Search
        </label>
        <input
          id="prompt-search"
          name="q"
          type="search"
          defaultValue={currentQuery}
          placeholder="e.g. extract_wisdom, summarize, claude"
          className="w-full rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:border-emerald-500/60 focus:outline-none"
        />
      </div>
      {currentLane !== 'all' && <input type="hidden" name="lane" value={currentLane} />}
      {currentCategory !== 'all' && (
        <input type="hidden" name="category" value={currentCategory} />
      )}
      <button
        type="submit"
        className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20"
      >
        Search
      </button>
    </form>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeLane(value: string | undefined): Lane | 'all' {
  const allowed: Array<Lane | 'all'> = [
    'all',
    'claude',
    'gpt',
    'gemini',
    'oss',
    'cross-lab',
  ]
  if (!value) return 'all'
  return (allowed as string[]).includes(value) ? (value as Lane | 'all') : 'all'
}

function normalizeCategory(value: string | undefined): Category | 'all' {
  const allowed: Array<Category | 'all'> = [
    'all',
    'analyze',
    'create',
    'extract',
    'summarize',
    'answer',
    'audit',
    'check',
    'compare',
    'improve',
    'write',
    'rate',
    'introspect',
    'profile',
  ]
  if (!value) return 'all'
  return (allowed as string[]).includes(value) ? (value as Category | 'all') : 'all'
}

function buildPageUrl(params: Record<string, string | undefined>): string {
  const usp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v && v.length > 0) usp.set(k, v)
  }
  const qs = usp.toString()
  return qs ? `/prompt-library?${qs}#browse-prompts` : '/prompt-library#browse-prompts'
}

function buildJsonLd(
  patterns: Pattern[],
  faqs: ReadonlyArray<{ question: string; answer: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'FrankX AI Prompt Library',
        description,
        url: 'https://www.frankx.ai/prompt-library',
        isPartOf: {
          '@type': 'WebSite',
          name: 'FrankX',
          url: 'https://www.frankx.ai',
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: patterns.length,
          itemListElement: patterns.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Article',
              name: p.frontmatter.title,
              description: p.frontmatter.description,
              url: `https://www.frankx.ai/prompt-library/${p.frontmatter.id}`,
              dateCreated: p.frontmatter.created || undefined,
              dateModified: p.frontmatter.updated || undefined,
              keywords: p.frontmatter.tags.join(', '),
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  }
}

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react'
import { getCommercialBlogPosts } from '@/lib/blog'
import { createMetadata } from '@/lib/seo'
import weeklyDeals from '@/data/affiliate/weekly-deals.json'

export const metadata = createMetadata({
  title: 'Verified AI stack, comparisons and partner deals',
  description:
    'Live-checked AI tools, honest side-by-side buyer guides, and verified partner terms across video, voice, data extraction, and creator workflows.',
  path: '/deals',
  keywords: [
    'ai tools deals',
    'higgsfield pricing',
    'elevenlabs pricing',
    'best ai headshot generator',
    'best local llm',
    'ai creator stack',
  ],
})

export default function DealsPage() {
  const buyerGuides = getCommercialBlogPosts()

  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-28 md:pt-36">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400">
            Commercial stack &amp; partner offers
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white md:text-5xl">
            Verified AI tools, buyer guides, and live partner terms
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/70 md:text-lg">
            Every comparison and partner offer here stays separated from the core{' '}
            <Link
              href="/blog"
              className="text-emerald-400 underline decoration-emerald-400/30 underline-offset-4 hover:text-emerald-300"
            >
              AI Architecture blog
            </Link>
            . Pricing pages are rechecked weekly rather than recycling expired coupon codes.
          </p>
        </div>

        <aside className="mt-8 flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#111216] p-5 text-sm text-white/70">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="text-white">Disclosure:</strong> {weeklyDeals.disclosure}{' '}
            <Link
              href="/affiliates"
              className="text-emerald-400 underline decoration-emerald-400/30 underline-offset-4 hover:text-emerald-300"
            >
              Full affiliate policy
            </Link>
            . Last checked <span className="font-mono text-white/90">{weeklyDeals.updatedAt}</span>.
          </p>
        </aside>
      </section>

      {/* Active Verified Partners */}
      <section className="mx-auto max-w-6xl border-t border-white/[0.06] px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-cyan-400">
              Active partner directory
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white md:text-3xl">
              Tools we run and monitor weekly
            </h2>
          </div>
          <p className="font-mono text-xs text-white/50">
            {weeklyDeals.partners.length} verified partners
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {weeklyDeals.partners.map((partner) => {
            const isExternal = partner.hopUrl.startsWith('http')
            const rel = isExternal ? 'sponsored noopener noreferrer' : 'sponsored'
            return (
              <article
                key={partner.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 transition-colors hover:border-emerald-500/30"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {partner.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-white/45">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {partner.lastVerified}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-white">{partner.partner}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{partner.headline}</p>
                  <p className="mt-3 text-xs leading-relaxed text-white/55">
                    {partner.verifiedPricingNote}
                  </p>
                  <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-white/45">
                    {partner.disclosure}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {isExternal ? (
                    <a
                      href={partner.hopUrl}
                      target="_blank"
                      rel={rel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-400"
                    >
                      View live offer
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={partner.hopUrl}
                      prefetch={false}
                      rel={rel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0a0a0b] transition-colors hover:bg-emerald-400"
                    >
                      View live offer
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  <a
                    href={partner.officialDocsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-white/60 underline decoration-white/20 underline-offset-4 hover:text-white"
                  >
                    Docs
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Indexed Buyer Guides & Comparison Reviews */}
      <section className="mx-auto max-w-6xl border-t border-white/[0.06] px-6 py-16 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-300">
              Tested buyer guides
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white md:text-3xl">
              Side-by-side comparisons and annual math
            </h2>
          </div>
          <p className="font-mono text-xs text-white/50">
            {buyerGuides.length} indexed guides
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {buyerGuides.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition-colors hover:border-white/20"
            >
              {post.image ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#111216]">
                  <Image
                    src={post.image}
                    alt={post.imageAlt || post.title}
                    fill
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300/85">
                    {post.lane === 'deals' ? 'Deal & pricing math' : 'Buyer guide'} · {post.readingTime}
                  </p>
                  <h3 className="mt-2 text-base font-semibold leading-snug text-white group-hover:text-emerald-300">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                    {post.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  Read comparison
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}

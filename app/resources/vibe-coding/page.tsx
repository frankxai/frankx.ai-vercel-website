import Image from 'next/image'
import Link from 'next/link'

import { ArticleRecommendation } from '@/components/blog/ArticleRecommendation'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { YouTubeEmbed } from '@/components/embeds'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import StackCostCalculator from '@/components/vibe-stack/StackCostCalculator'
import StackLadder from '@/components/vibe-stack/StackLadder'
import { createMetadata, siteConfig } from '@/lib/seo'
import { readableDate, vibeStack } from '@/lib/vibe-coding-stack'

const title = 'Vibe coding stack 2027: tools, prices and guides'
const description =
  'Pick your stage, see what thirteen vibe coding and agentic engineering tools cost in January 2027, and open the guides.'

export const metadata = createMetadata({
  title,
  description,
  path: vibeStack.hub,
  image: '/images/blog/vibe-coding-stack-2027/og.png',
  keywords: ['vibe coding stack', 'vibe coding tools', 'vibe coding prices', 'agentic engineering', 'Lovable', 'Claude Code', 'Codex', 'gstack'],
})

const starts = [
  { need: 'I have an idea and no code', go: 'Lovable', href: '/guides/lovable', why: 'The database and sign-in come with it.' },
  { need: 'I work in Next.js', go: 'v0', href: '/guides/v0', why: 'Each change arrives as a pull request.' },
  { need: 'My app has real users', go: 'Supabase', href: '/guides/supabase', why: 'Check who can read whose data first.' },
  { need: 'I am afraid to change my app', go: 'Claude Code', href: '/guides/claude-code-getting-started', why: 'Give an agent the repository and a test.' },
  { need: 'I want to charge for it', go: 'Stripe', href: '/guides/stripe-vibe-coded-app', why: 'Handle repeated events before the first sale.' },
  { need: 'I want one routine from idea to release', go: 'gstack', href: '/guides/gstack', why: 'See what its own tests support before you install it.' },
]

const further = [
  { href: '/guides/agentic-engineering-mastery-2026', label: 'Agentic engineering, the full guide' },
  { href: '/blog/maker-checker-cross-vendor-agent-verification-2027', label: 'One agent writes, another checks' },
  { href: '/blog/cost-per-verified-outcome-multi-model-routing-2027', label: 'What a verified result costs' },
  { href: '/guides/anatomy-of-a-production-skill', label: 'Anatomy of a production skill' },
  { href: '/blog/claude-code-skills-2026-the-10-you-need', label: 'Ten Claude Code skills to start with' },
]

const focus = 'rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300'
const link = `${focus} text-emerald-300 underline decoration-emerald-400/30 underline-offset-4 hover:decoration-emerald-300`
const h2 = 'font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl'
const lead = 'mt-4 max-w-2xl text-lg leading-8 text-white/75'

export default function VibeCodingHubPage() {
  const guides = vibeStack.tools.filter((t) => t.guide)
  return (
    <main className="bg-[#0a0a0b] pb-24 text-white">
      <JsonLd
        type="CollectionPage"
        id="vibe-coding-hub"
        data={{
          name: title,
          description,
          url: `${siteConfig.url}${vibeStack.hub}`,
          dateModified: vibeStack.checkedOn,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: guides.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t.name} guide`, url: `${siteConfig.url}${t.guide}` })),
          },
        }}
      />

      <header className="mx-auto max-w-6xl px-5 pt-28 sm:px-6">
        <Breadcrumbs items={[{ label: 'Resources', href: '/resources' }, { label: 'Vibe coding', href: vibeStack.hub }]} />
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h1 className="text-balance font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">Choose your vibe coding stack for 2027</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              Thirteen tools in four stages, from a first prompt to a team of agents. Prices come from each company&apos;s own page and were read on {readableDate(vibeStack.checkedOn)}.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <TrackedLink
                href={vibeStack.post}
                eventName="resource_hub_card_clicked"
                eventProperties={{ section: 'vibe_coding_hub', card: 'flagship_post' }}
                className="inline-flex min-h-[48px] items-center rounded-full bg-emerald-400 px-6 text-base font-semibold text-[#0a0a0b] hover:bg-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Read the full article
              </TrackedLink>
              <a href="#cost" className={`inline-flex min-h-[44px] items-center text-base ${link}`}>Work out your cost</a>
            </div>
          </div>
          <Image
            src="/images/blog/vibe-coding-stack-2027/hero.webp"
            alt="Tangled lines settle as they pass four markers, Prompt, Own, Engineer and Orchestrate, and leave as five straight channels."
            width={2400}
            height={1350}
            priority
            sizes="(min-width: 1024px) 600px, 100vw"
            className="h-auto w-full rounded-2xl border border-white/10"
          />
        </div>
      </header>

      <section aria-labelledby="start" className="mx-auto max-w-6xl px-5 pt-24 sm:px-6">
        <h2 id="start" className={h2}>Start from where you are</h2>
        <ul className="mt-8 grid list-none gap-x-12 p-0 md:grid-cols-2">
          {starts.map((s) => (
            <li key={s.href} className="border-t border-white/10">
              <Link href={s.href} className="group block py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300">
                <span className="block text-lg text-white/75">{s.need}</span>
                <span className="mt-1 block font-display text-2xl font-semibold text-white group-hover:text-emerald-300">{s.go}</span>
                <span className="mt-1 block text-base text-white/65">{s.why}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="stages" className="mx-auto max-w-6xl px-5 pt-24 sm:px-6">
        <h2 id="stages" className={h2}>The four stages</h2>
        <p className={lead}>Use the lowest one that gives you the proof you need. The line between two stages tells you when to move.</p>
        <StackLadder />
      </section>

      <section aria-labelledby="tools" className="mx-auto max-w-6xl px-5 pt-16 sm:px-6">
        <h2 id="tools" className={h2}>What each tool costs, and where to learn it</h2>
        <p className={lead}>No company on this list pays FrankX for the link.</p>
        {vibeStack.rungs.map((rung, i) => (
          <section key={rung.id} aria-labelledby={`tools-${rung.id}`} className="mt-10">
            <h3 id={`tools-${rung.id}`} className="text-base font-semibold text-emerald-300">{i + 1}. {rung.name}</h3>
            <ul className="mt-3 list-none p-0">
              {vibeStack.tools.filter((t) => t.rung === rung.id).map((t) => (
                <li key={t.id} className="grid gap-x-8 gap-y-2 border-t border-white/10 py-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_9rem]">
                  <div>
                    <a href={t.url} className={`inline-flex min-h-[44px] items-center text-lg font-semibold text-white underline decoration-white/25 underline-offset-4 hover:decoration-white ${focus}`}>{t.name}</a>
                    <p className="text-base leading-7 text-white/70">{t.job}</p>
                  </div>
                  <p className="text-base leading-7 text-white"><span className="mr-2 text-sm text-white/65 md:mr-0 md:block">Paid</span>{t.price}</p>
                  <p className="text-base leading-7 text-white/75"><span className="mr-2 text-sm text-white/65 md:mr-0 md:block">Free</span>{t.free}</p>
                  <p className="text-base leading-7">
                    {t.guide ? <Link href={t.guide} className={`inline-flex min-h-[44px] items-center ${link}`}>{t.name} guide</Link> : <a href={t.sources[0]} className={`inline-flex min-h-[44px] items-center ${link}`}>Official pricing</a>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section id="cost" aria-labelledby="cost-title" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 sm:px-6">
        <h2 id="cost-title" className={h2}>Work out your own cost</h2>
        <p className={lead}>Subscriptions are usually the small part. Your review time is the large one.</p>
        <StackCostCalculator />
      </section>

      <section aria-labelledby="agentic" className="mx-auto max-w-6xl px-5 pt-16 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 id="agentic" className={h2}>From vibe coding to agentic engineering</h2>
            <p className={lead}>Andrej Karpathy named both. In this half-hour talk he explains what has to survive the move: the quality bar professional software already had.</p>
            <div className="mt-8">
              <YouTubeEmbed id="96jN2OCOfLs" title="Andrej Karpathy: from vibe coding to agentic engineering, by Sequoia Capital" />
            </div>
          </div>
          <nav aria-labelledby="further" className="lg:pt-4">
            <h3 id="further" className="text-lg font-semibold text-white">Read next</h3>
            <ul className="mt-4 list-none p-0">
              {further.map((f) => (
                <li key={f.href} className="border-t border-white/10">
                  <Link href={f.href} className={`flex min-h-[56px] items-center py-3 text-base text-white/85 hover:text-emerald-300 ${focus}`}>{f.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section aria-labelledby="beside" className="mx-auto max-w-6xl px-5 pt-24 sm:px-6">
        <h2 id="beside" className={h2}>Beside the stack</h2>
        <p className={lead}>
          These do jobs the thirteen tools leave open.
        </p>
        <div className="max-w-3xl">
        <ArticleRecommendation affiliateId="wispr" article="vibe-coding-hub" title="Wispr Flow">
          Speak a prompt instead of typing it. The <Link href="/guides/wispr-flow" className={link}>Wispr Flow guide</Link> covers the setup.
        </ArticleRecommendation>
        <ArticleRecommendation affiliateId="apify" article="vibe-coding-hub" title="Apify">
          Collect public web data on a schedule when your app needs facts you do not have.
        </ArticleRecommendation>
        <ArticleRecommendation affiliateId="elevenlabs" article="vibe-coding-hub" title="ElevenLabs">
          Give your app a voice. The <Link href="/guides/elevenlabs-voice-guide" className={link}>ElevenLabs guide</Link> covers models and cost.
        </ArticleRecommendation>
        </div>
      </section>
    </main>
  )
}

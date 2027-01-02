import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, ClipboardCheck, ShieldCheck } from 'lucide-react'

import PartnerWorkflows from '@/components/affiliates/PartnerWorkflows'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Affiliates and partner links',
  description:
    'How FrankX handles affiliate links: every referral routes through a tracked /go/ hop, gets re-checked at click time, and falls back to the vendor homepage when verification is older than 45 days. The disclosure, the rules, and the partner workflows.',
  path: '/affiliates',
})

const stackHero = '/images/frontier-stack/stack-architecture-20270102.jpg'

const disclosureRules = [
  {
    icon: BadgeCheck,
    title: 'Referral links are marked, at the link',
    body: 'Any link that can earn a commission says "Affiliate link" right beside it. Unmarked links are editorial: they go to the official page and no commission changes hands.',
  },
  {
    icon: ClipboardCheck,
    title: 'Verification expires after 45 days',
    body: 'Every referral routes through a /go/ short link that re-checks the partner record at click time. When a partner\u2019s verification date is older than 45 days, the /go/ link falls back to the vendor\u2019s official homepage and tracks nothing.',
  },
  {
    icon: ShieldCheck,
    title: 'No "official partner" claims',
    body: 'No tool on this site is an official partner or endorsed placement. Tools without affiliate programs, including Anthropic, OpenAI, and Google, are recommended on merit alone.',
  },
]

// Direct editorial links. No referral routes exist for these tools; the URLs
// are the official public pages, preserved from the previous version of this page.
const directTools = [
  {
    id: 'claude',
    name: 'Claude by Anthropic',
    description: 'Constitutional AI system for strategic thinking and complex reasoning workflows.',
    url: 'https://claude.ai',
    expertNote: 'I use Claude Code as my daily build harness.',
  },
  {
    id: 'railway',
    name: 'Railway',
    description: 'Zero-config infrastructure platform for rapid deployment and scaling.',
    url: 'https://railway.app',
    expertNote: 'Use a small service to check deploy logs and rollback before moving a larger app.',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    description: 'Frontend platform optimized for Next.js and edge computing.',
    url: 'https://vercel.com',
    expertNote: 'Check a preview deployment on mobile before promoting it.',
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Collaborative design platform with AI-powered features.',
    url: 'https://figma.com',
    expertNote: 'Design and prototyping tool.',
  },
  {
    id: 'plausible',
    name: 'Plausible Analytics',
    description: 'Privacy-first analytics without compromising intelligence insights.',
    url: 'https://plausible.io',
    expertNote: 'Privacy-focused web analytics.',
  },
]

export default function AffiliatesPage() {
  return (
    <main className="relative min-h-screen bg-[#070a0d] text-white">
      {/* ── Hero ── */}
      <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden">
        <Image
          src={stackHero}
          alt="Dark macro photograph of an obsidian glass and anodized slate monolith with emerald and cyan optical channels."
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Scrim for readable contrast over the plate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a0d] via-[#070a0d]/60 to-[#070a0d]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070a0d]/75 via-transparent to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-40 sm:pb-20">
          <p className="text-sm font-medium text-emerald-300/90">
            Affiliate disclosure and partner verification
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Affiliate links, verified and disclosed
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            Every referral on this site routes through a tracked <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm text-emerald-200">/go/</code> hop and is
            re-checked at click time. If a partner&rsquo;s verification lapses, the link quietly
            becomes a plain link to the official homepage. You always land in the right place;
            the commission is the part that expires, never the destination.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/stack"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              See the eight-layer stack <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <a
              href="#disclosure"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-medium text-white/85 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Read the disclosure
            </a>
          </div>
        </div>
      </section>

      {/* ── Disclosure and verification note ── */}
      <section
        id="disclosure"
        aria-labelledby="disclosure-heading"
        className="mx-auto max-w-6xl scroll-mt-8 px-6 py-16 sm:py-24"
      >
        <h2 id="disclosure-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Affiliate disclosure and verification note
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80">
          Some links on frankx.ai are affiliate links. If you buy through one, FrankX may earn a
          commission at no extra cost to you. That is the whole arrangement, and these three rules
          are how it is enforced in code rather than in good intentions.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {disclosureRules.map((rule) => {
            const Icon = rule.icon
            return (
              <div
                key={rule.title}
                className="rounded-2xl border border-white/[0.07] bg-[#0d1218]/80 p-6 [box-shadow:inset_0_1px_0_rgba(255,255,255,0.05)]"
              >
                <Icon aria-hidden="true" className="h-5 w-5 text-emerald-300" strokeWidth={1.5} />
                <h3 className="mt-4 text-base font-semibold text-white">{rule.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{rule.body}</p>
              </div>
            )
          })}
        </div>
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-white/70">
          The partner catalog, verification dates, and issued referral URLs live in one reviewed
          data file. When a program closes, its link falls back; when a program pays, the rate is
          disclosed next to the link that earns it. Nothing on this page claims a relationship the
          data file cannot show.
        </p>
      </section>

      {/* ── Partner workflows ── */}
      <div className="border-t border-white/[0.06]">
        <PartnerWorkflows />
      </div>

      {/* ── Direct editorial links ── */}
      <section
        aria-labelledby="direct-links-heading"
        className="mx-auto max-w-6xl px-6 py-16 sm:py-24"
      >
        <h2 id="direct-links-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Tools linked editorially
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/70">
          These have no referral route on this site. The links go to the official pages, and the
          note under each is the honest state of how I use them.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {directTools.map((tool) => (
            <article
              key={tool.id}
              id={tool.id}
              className="flex h-full scroll-mt-28 flex-col gap-4 rounded-2xl border border-white/[0.07] bg-[#0d1218]/80 p-6 transition-colors hover:border-white/[0.14] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <div>
                <h3 className="text-base font-semibold text-white">{tool.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{tool.description}</p>
              </div>
              <div className="rounded-xl border-l-2 border-emerald-400/50 bg-white/[0.03] p-3">
                <p className="text-sm leading-relaxed text-white/70">{tool.expertNote}</p>
              </div>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-5 py-2 text-sm font-semibold text-white/90 transition-colors hover:border-white/25 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Open {tool.name}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* ── Stack CTA ── */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d1218]/80 p-8 sm:p-10">
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            The architecture behind these picks
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/70">
            The eight-layer frontier stack maps every tool on this site to the job it does, with
            the trade-off written next to each entry.
          </p>
          <Link
            href="/stack"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            Open the FrankX stack <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}

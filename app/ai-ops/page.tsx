import Image from 'next/image'
import Link from 'next/link'

import AiOpsWorkbench from '@/components/ai-ops/AiOpsWorkbench'
import { STACK_LAYERS } from '@/components/ai-ops/ai-ops-data'
import JsonLd, { FAQPageJsonLd, type FAQItem } from '@/components/seo/JsonLd'
import { createMetadata, siteConfig } from '@/lib/seo'

const heroImage = '/images/starlight-uplevel/ai-ops-control-plane-20270102.jpg'

const description =
  'A six-layer reference architecture for running AI agents in production: model routing, edge and multi-cloud runtime, harnesses and protocols, context and memory, cross-vendor evals, and hard cost caps.'

export const metadata = createMetadata({
  title: 'The six-layer production AI stack',
  description,
  path: '/ai-ops',
  image: heroImage,
  type: 'article',
  updatedTime: '2027-01-02',
  authors: ['Frank Riemer'],
  keywords: [
    'AI ops',
    'production AI stack',
    'LLM operations',
    'model routing',
    'agent harness',
    'MCP',
    'A2A',
    'context engineering',
    'LLM evals',
    'AI cost control',
    'multi-cloud AI',
  ],
})

const faqs: FAQItem[] = [
  {
    question: 'What is AI ops?',
    answer:
      'The work of keeping AI agents reliable once they take real traffic: choosing and switching models, running them close to users and data, giving them tools and memory, testing every change, and capping what a run may spend.',
  },
  {
    question: 'Do I need all six layers on day one?',
    answer:
      'No. Start with routing, evals and a cost cap, because those are the layers where an early shortcut is expensive to undo. The readiness check on this page ranks what is open by that cost.',
  },
  {
    question: 'Is this stack tied to one cloud or one model lab?',
    answer:
      'No. Each layer is described by the job it does and lists more than one vendor. The architecture assumes you will change model lab, harness or cloud at least once.',
  },
  {
    question: 'Why should a different lab review the output?',
    answer:
      'A model tends to repeat its own mistakes when asked to check its own work. A reviewer from another lab fails in different places, so consequential output gets a second reading that is independent in practice.',
  },
  {
    question: 'Where does memory fit?',
    answer:
      'Layer four. The STELLAR method decides what an agent knows on each call and keeps a hash of it. It has its own page with a compiler you can run.',
  },
]

const related = [
  {
    href: '/starlight',
    label: 'The STELLAR method',
    body: 'Layer four in full: seven stages for context and memory, with a compiler that runs in the page.',
  },
  {
    href: '/ai-architect',
    label: 'AI Architect',
    body: 'The review of the four architecture decisions that are expensive to reverse, as a page you can work through.',
  },
  {
    href: '/stack',
    label: 'The FrankX stack',
    body: 'The tools, templates and infrastructure in daily use here.',
  },
  {
    href: '/blueprints',
    label: 'Architecture blueprints',
    body: 'Blueprints, prompt architectures and multi-agent workflows, with self-serve access.',
  },
] as const

const earlierNotes = [
  { href: '/ai-ops/architecture', label: 'Reference architectures' },
  { href: '/ai-ops/patterns', label: 'Implementation patterns' },
  { href: '/ai-ops/maturity', label: 'Maturity model' },
  { href: '/ai-ops/agi-ready', label: 'Memory hierarchies' },
] as const

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4]'
const textLink = `rounded-sm text-[#10b981] underline decoration-[#10b981]/40 underline-offset-4 transition-colors hover:text-white ${focusRing}`

export default function AiOpsPage() {
  const url = `${siteConfig.url}/ai-ops`

  return (
    <main className="bg-[#070a0d] text-white">
      <JsonLd
        id="ai-ops-webpage"
        type="WebPage"
        data={{
          name: 'The six-layer production AI stack',
          description,
          url,
          inLanguage: 'en',
          isPartOf: { '@type': 'WebSite', name: siteConfig.shortName, url: siteConfig.url },
          primaryImageOfPage: `${siteConfig.url}${heroImage}`,
        }}
      />
      <JsonLd
        id="ai-ops-techarticle"
        data={{
          '@type': 'TechArticle',
          headline: 'The six-layer production AI stack',
          description,
          image: `${siteConfig.url}${heroImage}`,
          url,
          mainEntityOfPage: url,
          dateModified: '2027-01-02',
          inLanguage: 'en',
          proficiencyLevel: 'Expert',
          author: { '@type': 'Person', name: 'Frank Riemer', url: `${siteConfig.url}/about` },
          publisher: { '@type': 'Organization', name: 'FrankX', url: siteConfig.url },
          about: STACK_LAYERS.map((layer) => layer.name),
        }}
      />
      <FAQPageJsonLd id="ai-ops-faq" faqs={faqs} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={heroImage}
          alt="Stacked plates of dark slate and smoked glass, with emerald and cyan lines routed between the layers."
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[72%_bottom]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[#070a0d]/75 sm:bg-transparent sm:bg-gradient-to-r sm:from-[#070a0d] sm:via-[#070a0d]/75 sm:to-transparent"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#070a0d] to-transparent" />

        <div className="mx-auto flex min-h-[40rem] max-w-6xl flex-col justify-center px-6 pb-20 pt-36 md:min-h-[46rem]">
          <div className="max-w-xl">
            <h1 className="text-balance font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              The six-layer production AI stack
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-white/80">
              Model routing across seven labs, edge and multi-cloud runtime, agent harnesses, context and memory,
              cross-vendor evals, and hard cost caps. Each layer names its tools, the decision that is expensive to
              reverse and the check that shows it works.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href="#workbench"
                className={`inline-flex min-h-[48px] items-center rounded-full bg-[#10b981] px-7 text-base font-semibold text-[#070a0d] transition-colors hover:bg-white ${focusRing}`}
              >
                Check your readiness
              </a>
              <a href="#layers" className={`inline-flex min-h-[44px] items-center text-base ${textLink}`}>
                See the six layers
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Layers */}
      <section id="layers" className="scroll-mt-24 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Six layers, one job each</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Every layer is described by its job, so any vendor in it can be replaced. The second column is the reason
            to decide carefully: it names what is slow and costly to undo once traffic depends on it.
          </p>
          <ol className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {STACK_LAYERS.map((layer) => (
              <li key={layer.id} className="grid gap-x-10 gap-y-5 py-9 md:grid-cols-[4rem_1.1fr_1fr]">
                <span aria-hidden className="font-display text-5xl font-semibold leading-none text-[#10b981]">
                  {layer.number}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">{layer.name}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-white/90">{layer.job}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-2 gap-y-2" aria-label={`Tools and vendors for ${layer.name}`}>
                    {layer.tools.map((tool) => (
                      <li
                        key={tool}
                        className="rounded-full border border-white/15 px-3 py-1 font-mono text-sm text-white/80"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                  {layer.id === 'memory' && (
                    <p className="mt-4 text-base">
                      <Link href="/starlight" className={textLink}>
                        Read the STELLAR method and run its compiler
                      </Link>
                    </p>
                  )}
                </div>
                <dl className="space-y-4 text-base leading-relaxed">
                  <div>
                    <dt className="text-sm text-[#06b6d4]">Expensive to reverse</dt>
                    <dd className="mt-1 text-white/85">{layer.reversal}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-[#06b6d4]">The check</dt>
                    <dd className="mt-1 text-white/70">{layer.check}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Workbench */}
      <section id="workbench" className="scroll-mt-24 border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Choose an architecture, then check it
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Three starting points by size and data sensitivity, each with the commands that stand it up. Beside them,
            the twelve checks that decide whether it is ready for traffic.
          </p>
          <div className="mt-10">
            <AiOpsWorkbench />
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-white/10 bg-[#0d1218] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Go further</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {related.map((item) => (
              <li key={item.href} className="border-t border-white/10 pt-6">
                <Link href={item.href} className={`text-xl font-semibold ${textLink}`}>
                  {item.label}
                </Link>
                <p className="mt-2 text-base leading-relaxed text-white/70">{item.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 rounded-3xl border border-white/10 bg-[#070a0d] p-7 sm:p-10">
            <h3 className="font-display text-2xl font-semibold">Learn to build this stack</h3>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
              Agent Architecture Systems is a planned six-week course on production agent patterns, orchestration
              decisions and failure-safe execution. Its schedule is under review. Join the waitlist to hear when it
              opens.
            </p>
            <Link
              href="/waitlist?intent=course-agent-architecture-systems&source=ai-ops"
              className={`mt-6 inline-flex min-h-[48px] items-center rounded-full border border-[#10b981] px-7 text-base font-semibold text-white transition-colors hover:bg-[#10b981] hover:text-[#070a0d] ${focusRing}`}
            >
              Join the course waitlist
            </Link>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Questions</h2>
          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-6">
                <dt className="text-lg font-semibold text-white">{faq.question}</dt>
                <dd className="mt-2 text-base leading-relaxed text-white/75">{faq.answer}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-16 font-display text-2xl font-semibold tracking-tight">Earlier notes, February 2026</h2>
          <p className="mt-3 text-base leading-relaxed text-white/70">
            Four older pages from this hub. They predate the six-layer model and are kept for reference.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-base">
            {earlierNotes.map((note) => (
              <li key={note.href}>
                <Link href={note.href} className={textLink}>
                  {note.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}

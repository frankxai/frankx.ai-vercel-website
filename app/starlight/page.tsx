import Image from 'next/image'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

import JsonLd, { FAQPageJsonLd, type FAQItem } from '@/components/seo/JsonLd'
import StellarSimulator from '@/components/starlight/StellarSimulator'
import { createMetadata, siteConfig } from '@/lib/seo'
import {
  ARCHITECTURE_COMPARISON,
  HARNESS_ROUTES,
  STELLAR_STAGES,
  TIER_SPECS,
} from '@/lib/stellar-method'

const heroImage = '/images/starlight-uplevel/stellar-context-architecture-20270102.jpg'
const siteRepo = 'https://github.com/frankxai/frankx.ai-vercel-website'
const contractUrl =
  'https://github.com/Starlight-Intelligence/Starlight-Intelligence-System/blob/main/docs/memory-provider/ADAPTER_CONTRACT.md'

// Checked against the test file by its own last test, so this number cannot drift.
const TEST_COUNT = 40

const description =
  'Seven stages decide what an AI agent knows on each call: scope, tier, evict, link, localize, attest and route. Includes a dependency-free context compiler that runs in the page.'

export const metadata = createMetadata({
  title: 'The STELLAR method for agent memory',
  description,
  path: '/starlight',
  image: heroImage,
  type: 'article',
  publishedTime: '2027-01-02',
  authors: ['Frank Riemer'],
  keywords: [
    'context engineering',
    'agent memory',
    'STELLAR method',
    'context compiler',
    'prompt injection',
    'MCP',
    'AGENTS.md',
    'multi-agent systems',
    'memory management for AI agents',
  ],
})

const faqs: FAQItem[] = [
  {
    question: 'Are the token counts exact?',
    answer:
      'They are a fixed estimate: one token per four UTF-8 bytes, rounded up. The estimate is the same on every machine, which is what the budget ceiling and the hash need. Pass a measured count on an atom and the compiler uses it.',
  },
  {
    question: 'Does STELLAR replace a vector database or a hosted memory service?',
    answer:
      'No. Those sit in tier L3 as projections. They speed up retrieval, and they can be rebuilt from the Markdown vault in L2 or swapped for another service without losing anything.',
  },
  {
    question: 'Why does a secret never enter a packet, even for a local model?',
    answer:
      'Context ends up in transcripts, logs and caches. A credential is resolved by the tool that needs it at call time, so the compiler has no boundary at which the secret class is cleared.',
  },
  {
    question: 'Which harnesses does the route stage cover?',
    answer:
      'Claude Code, Codex, Antigravity, Cursor, OpenCode and Hermes. Each loads a standing instruction file by itself, and the route stage writes the same compiled spine into the file that harness reads.',
  },
]

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4]'
const textLink = `rounded-sm text-[#10b981] underline decoration-[#10b981]/40 underline-offset-4 transition-colors hover:text-white ${focusRing}`

/** Renders `code` spans from the method data without a Markdown dependency. */
function inline(text: string): ReactNode {
  return text.split('`').map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-white">
        {part}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

export default function StarlightPage() {
  const url = `${siteConfig.url}/starlight`

  return (
    <main className="bg-[#070a0d] text-white">
      <JsonLd
        id="starlight-techarticle"
        data={{
          '@type': 'TechArticle',
          headline: 'The STELLAR method for agent memory',
          description,
          image: `${siteConfig.url}${heroImage}`,
          url,
          mainEntityOfPage: url,
          datePublished: '2027-01-02',
          dateModified: '2027-01-02',
          inLanguage: 'en',
          proficiencyLevel: 'Expert',
          author: { '@type': 'Person', name: 'Frank Riemer', url: `${siteConfig.url}/about` },
          publisher: { '@type': 'Organization', name: 'FrankX', url: siteConfig.url },
          about: ['Context engineering', 'Memory management for AI agents', 'Prompt injection defence'],
        }}
      />
      <FAQPageJsonLd id="starlight-faq" faqs={faqs} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={heroImage}
          alt="Seven glass plates suspended one above another in a dark concrete room, joined by a single vertical line of light."
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[78%_center]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[#070a0d]/70 sm:bg-transparent sm:bg-gradient-to-r sm:from-[#070a0d] sm:via-[#070a0d]/80 sm:to-transparent"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#070a0d] to-transparent" />

        <div className="mx-auto flex min-h-[40rem] max-w-6xl flex-col justify-center px-6 pb-20 pt-36 md:min-h-[46rem]">
          <div className="max-w-xl">
            <p className="text-base text-white/70">Starlight systems for superintelligence</p>
            <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              The STELLAR method for agent memory
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-white/80">
              Seven stages decide what an agent knows on each call: scope, tier, evict, link, localize, attest and route.
              The compiler behind them is one dependency-free TypeScript file, held to its rules by {TEST_COUNT} tests,
              and it runs in this page.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href="#simulator"
                className={`inline-flex min-h-[48px] items-center rounded-full bg-[#10b981] px-7 text-base font-semibold text-[#070a0d] transition-colors hover:bg-white ${focusRing}`}
              >
                Compile a packet
              </a>
              <a href="#stages" className={`inline-flex min-h-[44px] items-center text-base ${textLink}`}>
                Read the seven stages
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Simulator */}
      <section id="simulator" className="scroll-mt-24 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Compile a packet</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Pick a workload, a budget and a destination. The compiler runs in your browser on sample memory and shows
            what ships, what stays behind and why.
          </p>
          <div className="mt-10">
            <StellarSimulator />
          </div>
        </div>
      </section>

      {/* Stages */}
      <section id="stages" className="scroll-mt-24 border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Seven stages, one rule each</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Each stage states one property of the packet, and the test file holds the compiler to it. The order is
            fixed: a stale fact is removed before privacy is checked, and privacy is checked before anything is ranked.
          </p>
          <ol className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {STELLAR_STAGES.map((stage) => (
              <li key={stage.key} className="grid gap-x-10 gap-y-4 py-9 md:grid-cols-[5rem_1fr_1fr]">
                <span aria-hidden className="font-display text-5xl font-semibold leading-none text-[#10b981]">
                  {stage.letter}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">{stage.name}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-white/90">{stage.does}</p>
                  <p className="mt-3 text-base leading-relaxed text-white/70">{inline(stage.mechanism)}</p>
                </div>
                <dl className="space-y-4 text-base leading-relaxed">
                  <div>
                    <dt className="text-sm text-[#06b6d4]">The test holds it to</dt>
                    <dd className="mt-1 text-white/85">{stage.invariant}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-[#06b6d4]">What it stops</dt>
                    <dd className="mt-1 text-white/70">{stage.prevents}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Tiers */}
      <section className="border-t border-white/10 bg-[#0d1218] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Four tiers of memory</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            The tiers differ in what they promise. The vault in L2 is the only authority. Everything in L3 can be
            deleted and rebuilt from it.
          </p>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-4">
            {TIER_SPECS.map((spec) => (
              <li key={spec.tier} className="bg-[#070a0d] p-7">
                <p className="font-mono text-base text-[#10b981]">{spec.tier}</p>
                <h3 className="mt-2 font-display text-xl font-semibold">{spec.name}</h3>
                <p className="mt-3 text-base leading-relaxed text-white/75">{inline(spec.holds)}</p>
                <p className="mt-4 border-t border-white/10 pt-4 text-base leading-relaxed text-white/90">
                  {spec.guarantee}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Comparison */}
      <section className="border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            What changes against the usual setup
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            STELLAR adds no runtime of its own. It is a set of rules over standards and services you may already run.
          </p>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-white/20 text-sm text-white/65">
                  <th scope="col" className="py-3 pr-6 font-normal">
                    Concern
                  </th>
                  <th scope="col" className="py-3 pr-6 font-normal">
                    Common default
                  </th>
                  <th scope="col" className="py-3 pr-6 font-normal">
                    With STELLAR
                  </th>
                  <th scope="col" className="py-3 font-normal">
                    Builds on
                  </th>
                </tr>
              </thead>
              <tbody>
                {ARCHITECTURE_COMPARISON.map((row) => (
                  <tr key={row.concern} className="border-b border-white/10 align-top">
                    <th scope="row" className="py-4 pr-6 font-semibold text-white">
                      {row.concern}
                    </th>
                    <td className="py-4 pr-6 leading-relaxed text-white/65">{row.commonDefault}</td>
                    <td className="py-4 pr-6 leading-relaxed text-white/90">{inline(row.stellar)}</td>
                    <td className="py-4 leading-relaxed text-white/65">{row.buildsOn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Route */}
      <section className="border-t border-white/10 bg-[#0d1218] px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">One packet, six harnesses</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/75">
              Every coding harness loads a standing instruction file by itself. The route stage writes the same compiled
              spine into each one, so a rule changed in the vault reaches every agent on its next start. Most of them
              now share one convention,{' '}
              <a href="https://agents.md" className={textLink}>
                AGENTS.md
              </a>
              .
            </p>
            <p className="mt-4 text-lg leading-relaxed text-white/75">
              Tools reach the agent over{' '}
              <a href="https://modelcontextprotocol.io" className={textLink}>
                MCP
              </a>{' '}
              and agents reach each other over{' '}
              <a href="https://a2a-protocol.org" className={textLink}>
                A2A
              </a>
              . Whatever comes back through either is untrusted by default and is enveloped before it enters a packet.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-white/20 text-sm text-white/65">
                  <th scope="col" className="py-3 pr-6 font-normal">
                    Harness
                  </th>
                  <th scope="col" className="py-3 pr-6 font-normal">
                    From
                  </th>
                  <th scope="col" className="py-3 font-normal">
                    Reads at start
                  </th>
                </tr>
              </thead>
              <tbody>
                {HARNESS_ROUTES.map((route) => (
                  <tr key={route.harness} className="border-b border-white/10">
                    <th scope="row" className="py-3.5 pr-6 font-semibold text-white">
                      {route.harness}
                    </th>
                    <td className="py-3.5 pr-6 text-white/65">{route.maker}</td>
                    <td className="py-3.5 font-mono text-sm text-white/90">{route.reads}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Stronger models */}
      <section className="border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Why this holds as models get stronger
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-white/80">
            A stronger model reads more, plans further ahead and calls more tools in one task. It still acts only on the
            packet it is handed for each call. That packet is the part an operator controls, and it is the part this
            method covers: what goes in, what is kept out, and a record of both.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-white/80">
            The method has limits. It does not make a model more capable, it does not judge whether an answer is right,
            and it does not replace evals. Those belong to the layers above it in the{' '}
            <Link href="/ai-ops" className={textLink}>
              production AI stack
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Run it */}
      <section className="border-t border-white/10 bg-[#0d1218] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Run it yourself</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            The compiler, the method data and the tests are in this site&apos;s public repository. Three commands run
            all {TEST_COUNT} tests on Node 22.6 or newer.
          </p>
          <pre className="mt-8 overflow-x-auto rounded-2xl bg-[#070a0d] p-6 font-mono text-sm leading-relaxed text-white/90">
            {`git clone ${siteRepo}
cd frankx.ai-vercel-website
node --experimental-strip-types --test scripts/tests/stellar-compiler.test.mjs`}
          </pre>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70">
            The vault that implements L2, {inline('`starlight-memory` with its `local_core` provider')}, is private for
            now. Its provider contract is published in the{' '}
            <a href={contractUrl} className={textLink}>
              Starlight Intelligence System repository
            </a>
            .
          </p>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-base">
            <li>
              <a href={`${siteRepo}/blob/main/lib/stellar-compiler.ts`} className={textLink}>
                Compiler source
              </a>
            </li>
            <li>
              <Link href="/ai-ops" className={textLink}>
                The six-layer production AI stack
              </Link>
            </li>
            <li>
              <Link href="/ai-architect" className={textLink}>
                AI Architect
              </Link>
            </li>
            <li>
              <Link href="/stack" className={textLink}>
                Tools in the FrankX stack
              </Link>
            </li>
          </ul>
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
        </div>
      </section>
    </main>
  )
}

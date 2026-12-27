'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Copy } from 'lucide-react'
import { GsapChoreographyCard } from '@/components/living-ui/GsapChoreographyCard'
import { LiquidGlassStage } from '@/components/living-ui/LiquidGlassStage'
import { ProceduralOrbitalHero } from '@/components/living-ui/ProceduralOrbitalHero'
import { AgentReadableOfferCard } from '@/components/living-ui/AgentReadableOfferCard'

export interface SdkCatalogItem {
  name: string
  title: string
  license: string
  dependencies: string
  installCommand: string
  summary: string
}

export const LIVING_UI_CATALOG: readonly SdkCatalogItem[] = [
  {
    name: 'gsap-choreography-card',
    title: 'GSAP Choreography Card',
    license: 'MIT wrapper · GSAP No-Charge',
    dependencies: 'gsap, @gsap/react, lucide-react',
    installCommand: 'npx shadcn@latest add https://www.frankx.ai/r/gsap-choreography-card.json',
    summary: 'Compositor-only transforms, interrupt-safe useGSAP cleanup, fine-pointer sheen guard, and keyboard expansion.',
  },
  {
    name: 'liquid-glass-stage',
    title: 'Liquid Glass Adaptive Stage',
    license: 'MIT',
    dependencies: 'Zero external runtime deps',
    installCommand: 'npx shadcn@latest add https://www.frankx.ai/r/liquid-glass-stage.json',
    summary: 'Adaptive full, lite, and static rendering tiers with a 24ms frame-budget governor and offscreen pause.',
  },
  {
    name: 'procedural-orbital-hero',
    title: 'Procedural Orbital Hero',
    license: 'MIT',
    dependencies: 'Zero external runtime deps',
    installCommand: 'npx shadcn@latest add https://www.frankx.ai/r/procedural-orbital-hero.json',
    summary: 'Zero-asset harmonic orbital canvas with 3 frequency presets, CLS-zero box reservation, and static fallback.',
  },
  {
    name: 'agent-readable-offer-card',
    title: 'Agent-Readable Offer Card',
    license: 'MIT',
    dependencies: 'lucide-react + agent-bridge',
    installCommand: 'npx shadcn@latest add https://www.frankx.ai/r/agent-readable-offer-card.json',
    summary: 'Waitlist-first offer block backed by createAgent state, synchronized JSON-LD, and accessible status feedback.',
  },
  {
    name: 'arena-split-comparator',
    title: 'Arena Split Comparator',
    license: 'MIT',
    dependencies: 'lucide-react',
    installCommand: 'npx shadcn@latest add https://www.frankx.ai/r/arena-split-comparator.json',
    summary: 'Blind A/B iframe sandbox comparator enforcing opaque-origin allow-scripts isolation with viewport toggles.',
  },
]

function CopyInstallButton({ command, label }: { command: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy install command for ${label}`}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 font-mono text-xs text-zinc-200 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
      )}
      <span>{copied ? 'Copied' : 'Copy shadcn command'}</span>
    </button>
  )
}

export function LivingSdkShowcase() {
  const [forceReduced, setForceReduced] = useState(false)

  return (
    <main className="min-h-[100dvh] bg-[#0a0a0b] text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        <header className="border-b border-white/10 pb-10">
          <Link
            href="/design-lab"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Design Lab
          </Link>

          <p className="mt-5 text-xs font-medium text-zinc-400">
            Living UI SDK · shadcn registry v2
          </p>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Motion and 3D primitives built to pass{' '}
            <span className="font-serif font-normal italic text-emerald-300">reduced-motion</span>{' '}
            checks
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Every component ships under MIT or GSAP No-Charge licensing, degrades across full,
            lite, and static tiers, and installs directly from{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-zinc-100">
              /r/registry.json
            </code>
            . Zero React Bits or Commons-Clause packages enter this registry.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={forceReduced}
              onClick={() => setForceReduced((prev) => !prev)}
              className={`min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                forceReduced
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09]'
              }`}
            >
              {forceReduced ? 'Reduced motion preview: on' : 'Simulate reduced motion'}
            </button>
            <a
              href="/r/registry.json"
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/10 px-5 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Inspect /r/registry.json
            </a>
            <Link
              href="/agent-ready"
              className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              View agent-ready templates
            </Link>
          </div>

          <p role="status" aria-live="polite" className="mt-3 text-xs text-zinc-400">
            {forceReduced
              ? 'Live previews locked to static resting frames.'
              : 'Live previews follow your device motion preference and frame budget.'}
          </p>
        </header>

        {/* Live demos */}
        <section aria-labelledby="demo-orbital" className="border-b border-white/10 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="demo-orbital" className="text-2xl font-semibold text-white">
                Procedural orbital hero
              </h2>
              <p className="mt-1 text-base text-zinc-400">
                Zero external meshes or textures. Pauses when offscreen or hidden.
              </p>
            </div>
            <CopyInstallButton
              command={LIVING_UI_CATALOG[2]!.installCommand}
              label={LIVING_UI_CATALOG[2]!.title}
            />
          </div>
          <ProceduralOrbitalHero forceReducedMotion={forceReduced} />
        </section>

        <section aria-labelledby="demo-gsap" className="border-b border-white/10 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="demo-gsap" className="text-2xl font-semibold text-white">
                GSAP choreography cards
              </h2>
              <p className="mt-1 text-base text-zinc-400">
                Hover sheen runs only on fine pointers. Enter toggles, Escape closes.
              </p>
            </div>
            <CopyInstallButton
              command={LIVING_UI_CATALOG[0]!.installCommand}
              label={LIVING_UI_CATALOG[0]!.title}
            />
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <GsapChoreographyCard
              category="State"
              title="Context ledger"
              metricLabel="Origin"
              metricValue="opaque null"
              summary="Keeps every evaluated build and SHA-256 digest separate from production cookies."
              detail="Cloudflare Worker responses enforce Content-Security-Policy sandbox allow-scripts with connect-src 'none'. Inline srcDoc previews inject a matching meta CSP connect-src 'none' policy inside opaque-origin iframes."
              accent="emerald"
              forceReducedMotion={forceReduced}
            />
            <GsapChoreographyCard
              category="Verification"
              title="Cross-provider gate"
              metricLabel="Policy"
              metricValue="maker != checker"
              summary="Refuses self-judging verdicts inside blind pairwise evaluation packets."
              detail="Shuffles Candidate A and B with a deterministic salt and rejects any verdict JSON whose judge vendor matches either contestant vendor."
              accent="cyan"
              forceReducedMotion={forceReduced}
            />
            <GsapChoreographyCard
              category="Design"
              title="Adaptive motion contract"
              metricLabel="Budget"
              metricValue="24 ms/frame"
              summary="Drops animations to lighter tiers when a mid-range device misses its frame budget."
              detail="Monitors rolling frame durations over 60 samples and steps down automatically when sustained cost exceeds 24 ms on more than 35% of frames."
              accent="amber"
              forceReducedMotion={forceReduced}
            />
          </div>
        </section>

        <section aria-labelledby="demo-liquid" className="border-b border-white/10 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="demo-liquid" className="text-2xl font-semibold text-white">
                Liquid glass adaptive stage
              </h2>
              <p className="mt-1 text-base text-zinc-400">
                Ambient canvas depth that collapses cleanly into CSS gradients on lite and static tiers.
              </p>
            </div>
            <CopyInstallButton
              command={LIVING_UI_CATALOG[1]!.installCommand}
              label={LIVING_UI_CATALOG[1]!.title}
            />
          </div>
          <LiquidGlassStage forceReducedMotion={forceReduced} className="p-2">
            <div className="px-6 py-12 sm:px-10">
              <p className="max-w-2xl text-2xl font-semibold tracking-tight text-white">
                Motion supports hierarchy and drops out quietly on low-power hardware.
              </p>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-300">
                Toggle “Simulate reduced motion” above to watch the stage switch from live canvas
                gradients into its resting static composition without hiding content.
              </p>
            </div>
          </LiquidGlassStage>
        </section>

        <section aria-labelledby="demo-offer" className="border-b border-white/10 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="demo-offer" className="text-2xl font-semibold text-white">
                Agent-readable offer card
              </h2>
              <p className="mt-1 text-base text-zinc-400">
                Waitlist preview wired to immutable createAgent state and Schema.org JSON-LD.
              </p>
            </div>
            <CopyInstallButton
              command={LIVING_UI_CATALOG[3]!.installCommand}
              label={LIVING_UI_CATALOG[3]!.title}
            />
          </div>
          <AgentReadableOfferCard
            productId="living-ui-sdk-preview"
            productName="Living UI SDK updates"
            stageLabel="Preview · waitlist only"
            summary="Get notified when new benchmark-verified GSAP, WebGL, and WebMCP blocks enter the public shadcn registry."
            included={[
              'Full source TypeScript files with MIT or GSAP No-Charge license notes',
              'Reduced-motion static fallback and keyboard interaction test cases',
              'Deterministic mechanical receipt linked to the owning Arena round',
            ]}
            worksWith="Next.js 15+, React 19, Tailwind CSS, Claude Code, Codex"
          />
        </section>

        {/* Registry index table */}
        <section aria-labelledby="registry-index" className="pt-14">
          <h2 id="registry-index" className="text-2xl font-semibold text-white">
            License and dependency ledger
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0e12]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400">
                  <th className="px-4 py-3 font-medium">Component</th>
                  <th className="px-4 py-3 font-medium">License</th>
                  <th className="px-4 py-3 font-medium">Dependencies</th>
                  <th className="px-4 py-3 font-medium">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {LIVING_UI_CATALOG.map((item) => (
                  <tr key={item.name}>
                    <td className="px-4 py-3 font-medium text-zinc-100">{item.title}</td>
                    <td className="px-4 py-3 text-emerald-300">{item.license}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-300">{item.dependencies}</td>
                    <td className="px-4 py-3">
                      <a
                        href={`/r/${item.name}.json`}
                        className="inline-flex min-h-[44px] items-center font-mono text-xs text-cyan-300 underline decoration-cyan-300/30 underline-offset-4 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        /r/{item.name}.json
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

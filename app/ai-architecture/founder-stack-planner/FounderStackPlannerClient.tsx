'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Copy, Download, AlertTriangle, ArrowRight, Server, ShieldCheck, Layers, Sparkles, Terminal } from 'lucide-react'
import {
  BUSINESS_ARCHETYPES,
  FOUNDER_PHASES,
  computeFounderRecommendation,
  type BusinessTypeId,
  type FounderPhaseId,
  type FundingTrackId,
} from '@/lib/ai-architecture/founder-stack-data'
import { buildPlannerExportArtifacts, type ExportArtifact } from '@/lib/ai-architecture/founder-stack-artifacts'
import { TopologyDiagram } from './TopologyDiagram'

export function FounderStackPlannerClient() {
  const [businessType, setBusinessType] = useState<BusinessTypeId>('ai-saas')
  const [phaseId, setPhaseId] = useState<FounderPhaseId>('phase-1-credits')
  const [fundingTrack, setFundingTrack] = useState<FundingTrackId>('bootstrapped-zero-eq')
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle')
  const [activeArtifactId, setActiveArtifactId] = useState<ExportArtifact['id']>('compose')
  const [artifactCopyState, setArtifactCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle')

  const rec = computeFounderRecommendation({ businessType, phaseId, fundingTrack })
  const artifacts = buildPlannerExportArtifacts(rec)
  const activeArtifact = artifacts.find((a) => a.id === activeArtifactId) ?? artifacts[0]

  const buildBriefMarkdown = () =>
    [
      `# ${rec.archetype.label} — ${rec.phase.label}`,
      `Track: ${fundingTrack === 'bootstrapped-zero-eq' ? 'Bootstrapped (0% equity)' : 'Partner / accelerator / VC'}`,
      `Year-1 credit-funded floor: ~EUR ${rec.phase.creditYearOneMonthlyEur}/mo vs hyperscaler PaaS ~$${rec.phase.paasMonthlyUsd}/mo (post-credit Hetzner floor: EUR ${rec.phase.hetznerPermanentMonthlyEur}/mo)`,
      '',
      '## Recommended stack layers',
      ...rec.stackLayers.map((l) => `- **${l.layer}:** ${l.pick} — ${l.reason}`),
      '',
      '## Priority credit programs and traps',
      ...rec.recommendedCredits.map((c) => `- **${c.name}** (${c.valueLabel}): ${c.useFor} | Trap: ${c.cashTrap}`),
    ].join('\n')

  const triggerDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  const handleCopyBrief = async () => {
    const text = buildBriefMarkdown()
    try {
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 2000)
    } catch {
      triggerDownload(`founder-brief-${rec.archetype.id}.md`, text)
      setCopyState('fallback')
      setTimeout(() => setCopyState('idle'), 3500)
    }
  }

  const handleCopyArtifact = async () => {
    try {
      await navigator.clipboard.writeText(activeArtifact.content)
      setArtifactCopyState('copied')
      setTimeout(() => setArtifactCopyState('idle'), 2000)
    } catch {
      triggerDownload(activeArtifact.filename, activeArtifact.content)
      setArtifactCopyState('fallback')
      setTimeout(() => setArtifactCopyState('idle'), 3500)
    }
  }

  const handleDownloadArtifact = () => {
    triggerDownload(activeArtifact.filename, activeArtifact.content)
  }

  return (
    <div className="space-y-8">
      {/* Configuration Controls */}
      <section
        aria-label="Founder architecture configuration"
        className="rounded-xl border border-white/10 bg-[#0d110e] p-6 md:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-3">
          {/* 1. AI Business Archetype */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7fee64]">
              01 · Business model
            </p>
            <div className="mt-3 grid gap-2">
              {BUSINESS_ARCHETYPES.map((item) => {
                const active = item.id === businessType
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBusinessType(item.id)}
                    aria-pressed={active}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64] ${
                      active
                        ? 'border-[#7fee64]/70 bg-[#7fee64]/10 text-[#e3e5e1] font-medium'
                        : 'border-white/10 bg-white/[0.02] text-[#a8aba6] hover:border-white/25 hover:text-[#e3e5e1]'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Operating Phase */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7fee64]">
              02 · Growth phase
            </p>
            <div className="mt-3 grid gap-2">
              {FOUNDER_PHASES.map((phase) => {
                const active = phase.id === phaseId
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => setPhaseId(phase.id)}
                    aria-pressed={active}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64] ${
                      active
                        ? 'border-[#7fee64]/70 bg-[#7fee64]/10 text-[#e3e5e1]'
                        : 'border-white/10 bg-white/[0.02] text-[#a8aba6] hover:border-white/25 hover:text-[#e3e5e1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-sm font-medium">
                      <span>{phase.label}</span>
                      <span className="font-mono text-[11px] text-[#7fee64]">{phase.horizon}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#a8aba6]">{phase.objective}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Funding & Cost Comparison */}
          <div className="flex flex-col justify-between gap-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7fee64]">
                03 · Capital and equity track
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFundingTrack('bootstrapped-zero-eq')}
                  aria-pressed={fundingTrack === 'bootstrapped-zero-eq'}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64] ${
                    fundingTrack === 'bootstrapped-zero-eq'
                      ? 'border-[#7fee64]/70 bg-[#7fee64]/10 text-[#e3e5e1] font-medium'
                      : 'border-white/10 bg-white/[0.02] text-[#a8aba6] hover:border-white/25'
                  }`}
                >
                  Bootstrapped (0% equity)
                </button>
                <button
                  type="button"
                  onClick={() => setFundingTrack('partner-or-vc')}
                  aria-pressed={fundingTrack === 'partner-or-vc'}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64] ${
                    fundingTrack === 'partner-or-vc'
                      ? 'border-[#7fee64]/70 bg-[#7fee64]/10 text-[#e3e5e1] font-medium'
                      : 'border-white/10 bg-white/[0.02] text-[#a8aba6] hover:border-white/25'
                  }`}
                >
                  Partner, accelerator, or VC
                </button>
              </div>
            </div>

            {/* Tabular Monthly Cost Comparison */}
            <div className="rounded-lg border border-white/10 bg-[#040804] p-4">
              <div className="flex items-center justify-between text-xs text-[#a8aba6]">
                <span>Estimated monthly infra floor</span>
                <span className="font-mono text-[#7fee64]">tabular-nums</span>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 tabular-nums">
                <div className="rounded border border-white/10 bg-white/[0.02] p-2.5">
                  <dt className="text-[11px] text-[#a8aba6]">Hyperscaler</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-rose-300">
                    ${rec.phase.paasMonthlyUsd}/mo
                  </dd>
                </div>
                <div className="rounded border border-[#7fee64]/40 bg-[#7fee64]/10 p-2.5">
                  <dt className="text-[11px] text-[#e3e5e1]">Credits Year 1</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[#7fee64]">
                    €{rec.phase.creditYearOneMonthlyEur}/mo
                  </dd>
                </div>
                <div className="rounded border border-white/10 bg-white/[0.02] p-2.5">
                  <dt className="text-[11px] text-[#a8aba6]">Hetzner Year 2+</dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[#e3e5e1]">
                    €{rec.phase.hetznerPermanentMonthlyEur}/mo
                  </dd>
                  <dd className="mt-0.5 font-mono text-[10px] text-[#a8aba6]">
                    (~${rec.hetznerPermanentMonthlyUsdApprox}/mo USD eq.)
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-[#a8aba6]">
                Illustrative monthly delta vs. published PaaS list tiers (not guaranteed savings):{' '}
                <span className="font-mono text-[#7fee64] tabular-nums">
                  ~${rec.monthlySavingsUsdVsPaas}/mo
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive SVG Architecture Topology */}
      <TopologyDiagram rec={rec} />

      {/* Output Summary + Copy Action */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-white/10 bg-[#0d110e] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fee64]">
                Recommended production topology
              </p>
              <h2 className="mt-1 text-xl font-medium text-[#e3e5e1]">{rec.archetype.label}</h2>
              <p className="mt-1 text-sm text-[#a8aba6]">{rec.archetype.headline}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#e3e5e1] transition hover:border-[#7fee64]/60 hover:text-[#7fee64]"
            >
              {copyState === 'copied' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copyState === 'copied'
                ? 'Copied brief'
                : copyState === 'fallback'
                  ? 'Downloaded brief (.md)'
                  : 'Copy brief'}
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {rec.stackLayers.map((layer) => (
              <div
                key={layer.layer}
                className="rounded-lg border border-white/10 bg-[#040804] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7fee64]">
                    <Server className="h-3.5 w-3.5" />
                    {layer.layer}
                  </span>
                  <span className="text-sm font-medium text-[#e3e5e1]">{layer.pick}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#a8aba6]">{layer.reason}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#a8aba6]">
                <Layers className="h-3.5 w-3.5 text-[#7fee64]" /> Core workloads and templates
              </p>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#e3e5e1]">
                {rec.archetype.primaryWorkloads.map((w) => (
                  <li key={w}>• {w}</li>
                ))}
                {rec.archetype.templatesAndEngines.map((t) => (
                  <li key={t} className="text-[#a8aba6]">
                    → {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#a8aba6]">
                <Sparkles className="h-3.5 w-3.5 text-[#7fee64]" /> Monetization and gates
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#e3e5e1]">
                {rec.archetype.monetizationPath}
              </p>
              <p className="mt-2 text-xs text-[#a8aba6]">
                Agent pattern: <span className="text-[#e3e5e1]">{rec.archetype.agentRuntime}</span>
              </p>
            </div>
          </div>
        </section>

        {/* Credit Programs & SKU Cash-Trap Column */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-[#0d110e] p-6">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fee64]">
                Published credit programs ({rec.recommendedCredits.length})
              </p>
              <ShieldCheck className="h-4 w-4 text-[#7fee64]" />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#a8aba6]">
              Published program maximum caps—subject to entity eligibility, vendor approval, and $1 SKU invoice checks, not verified available funding.
            </p>
            <div className="mt-4 max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {rec.recommendedCredits.map((credit) => (
                <div
                  key={credit.id}
                  className="rounded-lg border border-white/10 bg-[#040804] p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#e3e5e1]">{credit.name}</h3>
                    <span className="font-mono text-[11px] text-[#7fee64]">{credit.tier}</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#e3e5e1]">{credit.valueLabel}</p>
                  <p className="mt-1.5 text-xs text-[#a8aba6]">{credit.useFor}</p>
                  <p className="mt-2 inline-flex items-start gap-1.5 rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-200">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                    <span>{credit.cashTrap}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d110e] p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fee64]">
              90-day execution sequence
            </p>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#a8aba6]">
              {rec.ninetyDayChecklist.map((step) => (
                <li key={step} className="rounded border border-white/5 bg-[#040804] px-3 py-2 text-[#e3e5e1]">
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <Link
                href="/blog/sovereign-ai-founder-infrastructure-guide-2026"
                className="inline-flex items-center gap-1 text-[#7fee64] hover:underline"
              >
                Read the full field guide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/blog/startup-ai-api-credits-2026"
                className="inline-flex items-center gap-1 text-[#a8aba6] hover:text-[#e3e5e1] hover:underline"
              >
                Inference SKU exclusions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* 3-Tab Real Builder Artifact Export Workbench */}
      <section
        aria-label="Exportable deployment configuration templates"
        className="rounded-xl border border-white/10 bg-[#0d110e] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fee64]">
              <Terminal className="h-3.5 w-3.5" /> Ready-to-deploy starter artifacts
            </p>
            <h2 className="mt-1 text-lg font-medium text-[#e3e5e1]">
              Export Docker Compose, LiteLLM config, and personalized credit roadmap
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyArtifact}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#e3e5e1] transition hover:border-[#7fee64]/60 hover:text-[#7fee64] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64]"
            >
              {artifactCopyState === 'copied' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {artifactCopyState === 'copied'
                ? 'Copied file'
                : artifactCopyState === 'fallback'
                  ? 'Downloaded instead'
                  : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownloadArtifact}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#7fee64]/50 bg-[#7fee64]/10 px-3.5 py-1.5 text-xs font-medium text-[#7fee64] transition hover:bg-[#7fee64]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64]"
            >
              <Download className="h-3.5 w-3.5" />
              Download {activeArtifact.filename}
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Configuration artifact tabs" className="mt-4 flex flex-wrap gap-2">
          {artifacts.map((tab) => {
            const selected = tab.id === activeArtifact.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveArtifactId(tab.id)}
                className={`rounded-lg border px-3.5 py-1.5 font-mono text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7fee64] ${
                  selected
                    ? 'border-[#7fee64]/70 bg-[#7fee64]/15 text-[#7fee64]'
                    : 'border-white/10 bg-[#040804] text-[#a8aba6] hover:border-white/25 hover:text-[#e3e5e1]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <pre
          role="tabpanel"
          className="mt-4 max-h-[380px] overflow-auto rounded-lg border border-white/10 bg-[#040804] p-4 font-mono text-xs leading-relaxed text-[#e3e5e1]"
        >
          <code>{activeArtifact.content}</code>
        </pre>
      </section>
    </div>
  )
}

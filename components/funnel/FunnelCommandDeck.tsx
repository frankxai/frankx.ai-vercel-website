'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import funnelCatalogJson from '@/data/funnel-experiments.json'
import visualManifestJson from '@/data/visual-pipeline-manifests.json'
import { compileAdCampaignPacks } from '@/lib/experiments/ad-campaign-compiler'
import { estimatePreviewCloudSavings } from '@/lib/experiments/cloudflare-edge-router'
import { resolveFunnelExperience, type FunnelCatalog } from '@/lib/experiments/funnel-engine'
import {
  computeRollbackPatch,
  resolveR2AssetUrl,
  type VisualPipelineManifest,
} from '@/lib/visual/pipeline-manifest'

const CATALOG = funnelCatalogJson as FunnelCatalog
const MANIFEST = visualManifestJson as VisualPipelineManifest

type SimulatedChannel = 'direct' | 'meta' | 'google' | 'chatgpt'

export function FunnelCommandDeck() {
  const [selectedRoute, setSelectedRoute] = useState<string>(CATALOG.experiments[0].route)
  const [channel, setChannel] = useState<SimulatedChannel>('direct')
  const [manualVariantId, setManualVariantId] = useState<string>('')
  const [monthlyPrs, setMonthlyPrs] = useState<number>(120)
  const [monthlyMediaViews, setMonthlyMediaViews] = useState<number>(250000)
  const [copiedPack, setCopiedPack] = useState<string>('')

  const activeExperiment = useMemo(
    () => CATALOG.experiments.find((exp) => exp.route === selectedRoute) ?? CATALOG.experiments[0],
    [selectedRoute],
  )

  const queryParams = useMemo(() => {
    const out: Record<string, string | undefined> = {}
    if (manualVariantId && activeExperiment.variants.some((v) => v.id === manualVariantId)) {
      out.v = manualVariantId
    } else if (channel !== 'direct') {
      out.utm_source = channel
    }
    return out
  }, [manualVariantId, channel, activeExperiment])

  const resolved = useMemo(
    () => resolveFunnelExperience(CATALOG, activeExperiment.route, queryParams, 'studio-qa-visitor'),
    [activeExperiment, queryParams],
  )

  const compiledPack = useMemo(() => compileAdCampaignPacks(CATALOG, MANIFEST), [])
  const savings = useMemo(
    () =>
      estimatePreviewCloudSavings({
        monthlyPrs,
        avgRepoMediaMb: 1945.5,
        monthlyMediaViews,
        avgAssetKb: 380,
      }),
    [monthlyPrs, monthlyMediaViews],
  )

  const manifestEntry = useMemo(
    () =>
      resolved
        ? MANIFEST.entries.find((item) => item.revisionId === resolved.effectiveVisualRevision) ?? null
        : null,
    [resolved],
  )

  const rollback = useMemo(() => {
    if (!manifestEntry || !manifestEntry.previousRevision) return null
    return computeRollbackPatch(MANIFEST, manifestEntry.revisionId)
  }, [manifestEntry])

  const r2PreviewUrl = useMemo(() => {
    if (!resolved) return ''
    return resolveR2AssetUrl(MANIFEST, resolved.effectiveVisualRevision, 960)
  }, [resolved])

  async function copyArtifact(text: string, label: string) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text)
        setCopiedPack(`${label} copied`)
      }
    } catch {
      setCopiedPack(`Clipboard unavailable for ${label}`)
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/10 bg-[#0b1322] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Doctrine 0 · spendExecution: {String(CATALOG.governance.spendExecution)} ({CATALOG.governance.approvalState})
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Dynamic Funnel, Split Test &amp; Channel Simulator
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Select funnel route">
            {CATALOG.experiments.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => {
                  setSelectedRoute(exp.route)
                  setManualVariantId('')
                }}
                aria-pressed={activeExperiment.route === exp.route}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeExperiment.route === exp.route
                    ? 'border-cyan-400 bg-cyan-400 text-slate-950 font-semibold'
                    : 'border-white/15 bg-white/5 text-white/75 hover:border-white/30'
                }`}
              >
                {exp.route} ({exp.icpSegment})
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/55">
                1. Traffic Channel Simulation
              </p>
              <div className="flex flex-wrap gap-2">
                {(['direct', 'meta', 'google', 'chatgpt'] as SimulatedChannel[]).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setChannel(ch)
                      setManualVariantId('')
                    }}
                    aria-pressed={channel === ch && !manualVariantId}
                    className={`rounded-md border px-3 py-1.5 text-xs capitalize ${
                      channel === ch && !manualVariantId
                        ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200 font-semibold'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    {ch === 'chatgpt' ? 'ChatGPT AI Ad' : ch === 'direct' ? 'Direct Split' : `${ch} Ads`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/55">
                2. Manual Split Variant Override (?v=)
              </p>
              <div className="flex flex-wrap gap-2">
                {activeExperiment.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setManualVariantId(variant.id)}
                    aria-pressed={resolved?.variant.id === variant.id}
                    className={`rounded-md border px-3 py-1.5 text-xs ${
                      resolved?.variant.id === variant.id
                        ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200 font-semibold'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    {variant.label} ({variant.weight}%)
                  </button>
                ))}
              </div>
            </div>

            {resolved && (
              <div className="rounded-xl border border-white/10 bg-black/30 p-4 text-sm">
                <p className="font-mono text-xs text-cyan-300">
                  resolutionReason={resolved.resolutionReason} · channel={resolved.channel} · revision={resolved.effectiveVisualRevision}
                </p>
                <p className="mt-2 font-semibold text-white">{resolved.variant.headline}</p>
                <p className="mt-1 text-white/70">{resolved.variant.subheadline}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs">
                  <Link
                    href={`${activeExperiment.route}?preview_split=1&v=${encodeURIComponent(resolved.variant.id)}`}
                    className="rounded-full bg-white px-3.5 py-1.5 font-semibold text-black"
                  >
                    Open Live Split QA URL
                  </Link>
                  <Link
                    href={resolved.variant.ctaHref}
                    className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/85"
                  >
                    {resolved.variant.ctaLabel}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/55">
                Visual Pipeline Version Control ({MANIFEST.r2Bucket})
              </p>
              {manifestEntry && (
                <div className="mt-2 space-y-2 text-xs">
                  <p className="text-white/90">
                    <span className="text-white/50">Revision:</span>{' '}
                    <code className="text-cyan-300">{manifestEntry.revisionId}</code> ({manifestEntry.originTool})
                  </p>
                  <p className="break-all text-white/80">
                    <span className="text-white/50">Immutable R2 URL:</span> <code>{r2PreviewUrl}</code>
                  </p>
                  <p className="break-all font-mono text-[11px] text-white/60">
                    sha256: {manifestEntry.sha256}
                  </p>
                  {rollback ? (
                    <pre className="mt-2 overflow-x-auto rounded border border-amber-400/20 bg-amber-950/20 p-2.5 font-mono text-[11px] text-amber-200">
                      {`# Atomic 1-line JSON rollback\n${rollback.oneLineJsonDiff}`}
                    </pre>
                  ) : (
                    <p className="text-emerald-300/80">Baseline v1 immutable plate locked.</p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/55">
                  Cloudflare Workers + R2 vs Vercel Previews
                </p>
                <span className="font-mono text-sm font-bold text-emerald-300">
                  Est. savings ${savings.estimatedMonthlySavingsUsd}/mo
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-white/75">
                  Monthly PR Previews: <strong className="text-white">{monthlyPrs}</strong>
                  <input
                    type="range"
                    min={20}
                    max={400}
                    step={10}
                    value={monthlyPrs}
                    onChange={(e) => setMonthlyPrs(Number(e.target.value))}
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>
                <label className="block text-xs text-white/75">
                  Monthly Media Views: <strong className="text-white">{monthlyMediaViews.toLocaleString()}</strong>
                  <input
                    type="range"
                    min={25000}
                    max={1000000}
                    step={25000}
                    value={monthlyMediaViews}
                    onChange={(e) => setMonthlyMediaViews(Number(e.target.value))}
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>
              </div>
              <p className="mt-2 text-xs text-white/65">
                Zero-egress media: <strong>{savings.zeroEgressGb} GB/mo</strong> · Vercel est:{' '}
                <strong>${savings.vercelEstimatedMonthlyUsd}</strong> vs Cloudflare Workers Paid + R2:{' '}
                <strong>${savings.cloudflareEstimatedMonthlyUsd}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0b1322] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              Staged Campaign Packs (Meta · Google RSA · ChatGPT Cards)
            </h3>
            <p className="text-xs text-white/60">
              Compiled deterministically with UTM attribution and zero autonomous spend permission.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyArtifact(JSON.stringify(compiledPack.metaAds, null, 2), 'Meta JSON')}
              className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/85 hover:border-cyan-400/50"
            >
              Copy Meta JSON ({compiledPack.metaAds.length})
            </button>
            <button
              type="button"
              onClick={() => copyArtifact(compiledPack.googleAdsCsv, 'Google RSA CSV')}
              className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/85 hover:border-cyan-400/50"
            >
              Copy Google RSA CSV ({compiledPack.googleAds.length})
            </button>
            <button
              type="button"
              onClick={() =>
                copyArtifact(JSON.stringify(compiledPack.chatgptCards, null, 2), 'ChatGPT Cards JSON')
              }
              className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/85 hover:border-cyan-400/50"
            >
              Copy ChatGPT Cards ({compiledPack.chatgptCards.length})
            </button>
          </div>
        </div>

        {copiedPack && <p className="mt-3 text-xs font-medium text-emerald-300">{copiedPack}</p>}

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {compiledPack.googleAds.map((row) => (
            <div key={row.campaignId} className="rounded-xl border border-white/10 bg-black/30 p-4 text-xs">
              <p className="font-semibold text-cyan-300">
                Google RSA · {row.icpSegment} · {row.campaignId}
              </p>
              <ul className="mt-2 space-y-1 text-white/90">
                {row.headlines.map((h) => (
                  <li key={h}>• {h} ({h.length}/30)</li>
                ))}
              </ul>
              <p className="mt-2 text-white/60">{row.descriptions[0]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

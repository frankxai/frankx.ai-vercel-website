'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import funnelCatalogJson from '@/data/funnel-experiments.json'
import { resolveFunnelExperience, type FunnelCatalog } from '@/lib/experiments/funnel-engine'

const CATALOG = funnelCatalogJson as FunnelCatalog

interface DynamicFunnelBannerProps {
  route: string
}

function getOrCreateVisitorSeed(): string {
  if (typeof window === 'undefined') return 'ssr-default'
  try {
    const existing = window.localStorage.getItem('fx_visitor_seed')
    if (existing) return existing
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `fx-${Math.random().toString(36).slice(2, 12)}`
    window.localStorage.setItem('fx_visitor_seed', generated)
    return generated
  } catch {
    return 'ssr-default'
  }
}

function FunnelBannerInner({ route }: DynamicFunnelBannerProps) {
  const searchParams = useSearchParams()
  const [manualId, setManualId] = useState<string>('')
  const [visitorSeed, setVisitorSeed] = useState<string>('ssr-default')

  useEffect(() => {
    setVisitorSeed(getOrCreateVisitorSeed())
  }, [])

  const queryRecord = useMemo(() => {
    const obj: Record<string, string | undefined> = {
      v: manualId || searchParams.get('v') || undefined,
      campaign: searchParams.get('campaign') || undefined,
      utm_source: searchParams.get('utm_source') || undefined,
      utm_medium: searchParams.get('utm_medium') || undefined,
      utm_campaign: searchParams.get('utm_campaign') || undefined,
    }
    return obj
  }, [searchParams, manualId])

  const previewSplitMode = searchParams.get('preview_split') === '1'
  const experiment = CATALOG.experiments.find((e) => e.route === route)
  const resolved = useMemo(() => resolveFunnelExperience(CATALOG, route, queryRecord, visitorSeed), [route, queryRecord, visitorSeed])

  if (!experiment || !resolved) return null

  const showDynamicBanner =
    previewSplitMode ||
    resolved.resolutionReason === 'manual-variant' ||
    resolved.resolutionReason === 'manual-campaign' ||
    resolved.resolutionReason === 'ad-channel-match' ||
    resolved.variant.id !== experiment.defaultVariantId

  if (!showDynamicBanner) return null

  return (
    <aside
      className="mx-auto mt-6 max-w-6xl px-6"
      aria-label="Campaign and split-test message match"
    >
      <div className="rounded-xl border border-cyan-400/25 bg-[#0b1322] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold uppercase tracking-wider text-cyan-300">
              {resolved.adMessageMatch ?? resolved.variant.eyebrow}
            </span>
            <span className="text-white/40">·</span>
            <span className="font-mono text-white/60">
              {resolved.effectiveVisualRevision} · {resolved.icpSegment}
            </span>
          </div>

          {previewSplitMode && experiment.variants.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Manual split switcher">
              <span className="mr-1 text-[11px] uppercase tracking-wider text-white/50">Split QA:</span>
              {experiment.variants.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setManualId(variant.id)}
                  aria-pressed={resolved.variant.id === variant.id}
                  className={`rounded border px-2 py-0.5 text-[11px] ${
                    resolved.variant.id === variant.id
                      ? 'border-cyan-400 bg-cyan-400 text-slate-950 font-semibold'
                      : 'border-white/15 bg-white/5 text-white/75'
                  }`}
                >
                  {variant.label} ({variant.weight}%)
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-base font-semibold text-white">{resolved.variant.headline}</p>
            <p className="mt-1 text-sm text-white/70">{resolved.variant.proofPoint}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={resolved.variant.ctaHref}
              className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300"
            >
              {resolved.variant.ctaLabel}
            </Link>
            {resolved.variant.secondaryCtaHref && resolved.variant.secondaryCtaLabel && (
              <Link
                href={resolved.variant.secondaryCtaHref}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white hover:border-white/35"
              >
                {resolved.variant.secondaryCtaLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}

export function DynamicFunnelBanner({ route }: DynamicFunnelBannerProps) {
  return (
    <Suspense fallback={null}>
      <FunnelBannerInner route={route} />
    </Suspense>
  )
}

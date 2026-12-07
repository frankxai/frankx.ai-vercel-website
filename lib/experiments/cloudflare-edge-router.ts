/**
 * Zero-dependency Cloudflare Workers / Edge split-test router + Preview Economics estimator.
 * Runs identically in Next.js server/tests and Cloudflare Workers edge middleware.
 */

import {
  resolveFunnelExperience,
  type FunnelCatalog,
  type ResolvedFunnelExperience,
} from './funnel-engine.ts'

export interface EdgeRouteResult {
  matched: boolean
  resolved: ResolvedFunnelExperience | null
  responseHeaders: Record<string, string>
  setCookieHeader: string | null
}

export interface PreviewCloudEconomicsInput {
  monthlyPrs: number
  avgRepoMediaMb: number
  monthlyMediaViews: number
  avgAssetKb: number
}

export interface PreviewCloudEconomicsReport {
  monthlyPrs: number
  zeroEgressGb: number
  vercelEstimatedMonthlyUsd: number
  cloudflareEstimatedMonthlyUsd: number
  estimatedMonthlySavingsUsd: number
}

function parseCookies(cookieHeader: string | null | undefined): Record<string, string> {
  if (!cookieHeader) return {}
  const out: Record<string, string> = {}
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = decodeURIComponent(v)
  }
  return out
}

export function routeEdgeFunnelRequest(
  requestUrl: string,
  cookieHeader: string | null | undefined,
  catalog: FunnelCatalog,
  visitorFallbackSeed = 'edge-anon',
): EdgeRouteResult {
  const url = new URL(requestUrl)
  const pathname = url.pathname.replace(/\/$/, '') || '/'
  const exp = catalog.experiments.find((item) => item.route === pathname)
  if (!exp) {
    return {
      matched: false,
      resolved: null,
      responseHeaders: {},
      setCookieHeader: null,
    }
  }

  const cookies = parseCookies(cookieHeader)
  const cookieKey = `fx_exp_${exp.id}`
  const stickyVariant = cookies[cookieKey]

  const queryParams: Record<string, string | undefined> = {
    v: url.searchParams.get('v') ?? undefined,
    campaign: url.searchParams.get('campaign') ?? undefined,
    utm_source: url.searchParams.get('utm_source') ?? undefined,
    utm_medium: url.searchParams.get('utm_medium') ?? undefined,
    utm_campaign: url.searchParams.get('utm_campaign') ?? undefined,
  }

  // Honor sticky bucket cookie only when no explicit manual override or ad-channel override is present.
  if (!queryParams.v && !queryParams.campaign && !queryParams.utm_source && stickyVariant) {
    const knownVariant = exp.variants.find((v) => v.id === stickyVariant)
    if (knownVariant) {
      queryParams.v = knownVariant.id
    }
  }

  const resolved = resolveFunnelExperience(catalog, pathname, queryParams, visitorFallbackSeed)
  if (!resolved) {
    return {
      matched: false,
      resolved: null,
      responseHeaders: {},
      setCookieHeader: null,
    }
  }

  const setCookieHeader =
    !queryParams.v && resolved.resolutionReason === 'split-bucket'
      ? `${cookieKey}=${encodeURIComponent(resolved.variant.id)}; Path=${pathname}; Max-Age=2592000; SameSite=Lax; Secure`
      : null

  return {
    matched: true,
    resolved,
    responseHeaders: {
      'X-FrankX-Funnel-Experiment': resolved.experimentId,
      'X-FrankX-Funnel-Variant': resolved.variant.id,
      'X-FrankX-Visual-Revision': resolved.effectiveVisualRevision,
      'X-FrankX-Channel': resolved.channel,
      'X-FrankX-Resolution': resolved.resolutionReason,
    },
    setCookieHeader,
  }
}

export function estimatePreviewCloudSavings(
  input: PreviewCloudEconomicsInput,
): PreviewCloudEconomicsReport {
  const monthlyPrs = Math.max(1, Math.round(input.monthlyPrs))
  const avgRepoMediaMb = Math.max(0, input.avgRepoMediaMb)
  const monthlyMediaViews = Math.max(0, Math.round(input.monthlyMediaViews))
  const avgAssetKb = Math.max(0, input.avgAssetKb)

  const zeroEgressGb = Number(((monthlyMediaViews * avgAssetKb) / (1024 * 1024)).toFixed(2))
  // Illustrative operational model: Vercel Fast Data Transfer overage (~$0.15/GB beyond allowance)
  // plus preview image transform/build minute overhead when binaries stay inside git public/.
  const previewBuildOverheadUsd = monthlyPrs * 0.12 + (avgRepoMediaMb / 1000) * monthlyPrs * 0.04
  const mediaEgressUsd = zeroEgressGb * 0.15
  const vercelEstimatedMonthlyUsd = Number((previewBuildOverheadUsd + mediaEgressUsd).toFixed(2))

  // Cloudflare Workers Paid base ($5/mo) + $0 R2 egress + $0.015/GB-month R2 storage.
  const storageGb = avgRepoMediaMb / 1024
  const cloudflareEstimatedMonthlyUsd = Number((5 + storageGb * 0.015).toFixed(2))
  const estimatedMonthlySavingsUsd = Number(
    Math.max(0, vercelEstimatedMonthlyUsd - cloudflareEstimatedMonthlyUsd).toFixed(2),
  )

  return {
    monthlyPrs,
    zeroEgressGb,
    vercelEstimatedMonthlyUsd,
    cloudflareEstimatedMonthlyUsd,
    estimatedMonthlySavingsUsd,
  }
}

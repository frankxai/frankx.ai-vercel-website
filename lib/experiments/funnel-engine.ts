/**
 * Deterministic funnel resolution, split testing, and Meta/Google/ChatGPT campaign
 * message-match engine for FrankX & Starlight role hubs.
 */

export type PaidOrOwnedChannel = 'direct' | 'meta' | 'google' | 'chatgpt' | 'email' | 'social'

export interface FunnelVariant {
  id: string
  label: string
  weight: number
  visualRevision: string
  eyebrow: string
  headline: string
  subheadline: string
  proofPoint: string
  ctaLabel: string
  ctaHref: string
  secondaryCtaLabel?: string
  secondaryCtaHref?: string
}

export interface ChannelOverride {
  campaignId: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  variantId: string
  adMessageMatch: string
  visualRevision: string
}

export interface FunnelExperiment {
  id: string
  route: string
  icpSegment: 'S1' | 'S2' | 'S3' | 'S4' | 'S5'
  description: string
  defaultVariantId: string
  variants: FunnelVariant[]
  channelOverrides: ChannelOverride[]
}

export interface FunnelCatalog {
  schemaVersion: 'starlight.funnel_experiment.v1'
  updatedAt: string
  governance: {
    spendExecution: boolean
    approvalState: string
    doctrineNote: string
  }
  experiments: FunnelExperiment[]
}

export interface ResolvedFunnelExperience {
  experimentId: string
  route: string
  icpSegment: string
  variant: FunnelVariant
  resolutionReason: 'manual-variant' | 'manual-campaign' | 'ad-channel-match' | 'split-bucket' | 'default'
  channel: PaidOrOwnedChannel
  adMessageMatch?: string
  effectiveVisualRevision: string
  activeCampaignId?: string
}

const REVISION_RE = /^v\d+@[a-z0-9-]+$/i

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function normalizeToken(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase()
}

export function validateFunnelCatalog(catalog: FunnelCatalog): void {
  if (catalog.schemaVersion !== 'starlight.funnel_experiment.v1') {
    throw new Error(`Unsupported funnel schema: ${catalog.schemaVersion}`)
  }
  if (catalog.governance.spendExecution !== false) {
    throw new Error('Doctrine 0 violation: spendExecution must remain false in static catalogs')
  }
  if (!Array.isArray(catalog.experiments) || catalog.experiments.length === 0) {
    throw new Error('Funnel catalog must define at least one experiment')
  }

  const seenRoutes = new Set<string>()
  for (const exp of catalog.experiments) {
    if (seenRoutes.has(exp.route)) {
      throw new Error(`Duplicate experiment route: ${exp.route}`)
    }
    seenRoutes.add(exp.route)

    const weightSum = exp.variants.reduce((acc, v) => acc + v.weight, 0)
    if (weightSum !== 100) {
      throw new Error(`Experiment ${exp.id} variant weights must sum to 100 (got ${weightSum})`)
    }

    const variantIds = new Set<string>()
    for (const variant of exp.variants) {
      if (!REVISION_RE.test(variant.visualRevision)) {
        throw new Error(`Variant ${variant.id} visualRevision must use immutable format v<N>@<id>`)
      }
      variantIds.add(variant.id)
    }

    if (!variantIds.has(exp.defaultVariantId)) {
      throw new Error(`Experiment ${exp.id} defaultVariantId "${exp.defaultVariantId}" not found`)
    }

    for (const override of exp.channelOverrides) {
      if (!variantIds.has(override.variantId)) {
        throw new Error(`Channel override ${override.campaignId} targets unknown variant ${override.variantId}`)
      }
      if (!REVISION_RE.test(override.visualRevision)) {
        throw new Error(`Override ${override.campaignId} visualRevision must use immutable format v<N>@<id>`)
      }
    }
  }
}

export function resolveFunnelExperience(
  catalog: FunnelCatalog,
  route: string,
  queryParams: Record<string, string | undefined>,
  visitorSeed = 'ssr-default',
): ResolvedFunnelExperience | null {
  const exp = catalog.experiments.find((item) => item.route === route)
  if (!exp) return null

  const findVariant = (id: string) => exp.variants.find((v) => v.id === id) ?? exp.variants[0]

  const manualVariantId = normalizeToken(queryParams.v)
  if (manualVariantId) {
    const chosen = exp.variants.find((v) => v.id.toLowerCase() === manualVariantId)
    if (chosen) {
      return {
        experimentId: exp.id,
        route: exp.route,
        icpSegment: exp.icpSegment,
        variant: chosen,
        resolutionReason: 'manual-variant',
        channel: 'direct',
        effectiveVisualRevision: chosen.visualRevision,
      }
    }
  }

  const manualCampaign = normalizeToken(queryParams.campaign)
  if (manualCampaign) {
    const override = exp.channelOverrides.find((c) => c.campaignId.toLowerCase() === manualCampaign)
    if (override) {
      return {
        experimentId: exp.id,
        route: exp.route,
        icpSegment: exp.icpSegment,
        variant: findVariant(override.variantId),
        resolutionReason: 'manual-campaign',
        channel: (['meta', 'google', 'chatgpt'].includes(override.utmSource)
          ? override.utmSource
          : 'direct') as PaidOrOwnedChannel,
        adMessageMatch: override.adMessageMatch,
        effectiveVisualRevision: override.visualRevision,
        activeCampaignId: override.campaignId,
      }
    }
  }

  const utmSource = normalizeToken(queryParams.utm_source)
  const utmMedium = normalizeToken(queryParams.utm_medium)
  const utmCampaign = normalizeToken(queryParams.utm_campaign)

  if (utmSource) {
    const exactMatch =
      exp.channelOverrides.find(
        (c) =>
          c.utmSource === utmSource &&
          (!utmMedium || c.utmMedium === utmMedium) &&
          (!utmCampaign || c.utmCampaign === utmCampaign),
      ) ?? exp.channelOverrides.find((c) => c.utmSource === utmSource)

    if (exactMatch) {
      return {
        experimentId: exp.id,
        route: exp.route,
        icpSegment: exp.icpSegment,
        variant: findVariant(exactMatch.variantId),
        resolutionReason: 'ad-channel-match',
        channel: (['meta', 'google', 'chatgpt', 'email', 'social'].includes(utmSource)
          ? utmSource
          : 'direct') as PaidOrOwnedChannel,
        adMessageMatch: exactMatch.adMessageMatch,
        effectiveVisualRevision: exactMatch.visualRevision,
        activeCampaignId: exactMatch.campaignId,
      }
    }
  }

  if (exp.variants.length > 1 && visitorSeed !== 'ssr-default') {
    const bucket = fnv1aHash(`${exp.id}:${visitorSeed}`) % 100
    let cumulative = 0
    for (const variant of exp.variants) {
      cumulative += variant.weight
      if (bucket < cumulative) {
        return {
          experimentId: exp.id,
          route: exp.route,
          icpSegment: exp.icpSegment,
          variant,
          resolutionReason: 'split-bucket',
          channel: 'direct',
          effectiveVisualRevision: variant.visualRevision,
        }
      }
    }
  }

  const fallback = findVariant(exp.defaultVariantId)
  return {
    experimentId: exp.id,
    route: exp.route,
    icpSegment: exp.icpSegment,
    variant: fallback,
    resolutionReason: 'default',
    channel: 'direct',
    effectiveVisualRevision: fallback.visualRevision,
  }
}

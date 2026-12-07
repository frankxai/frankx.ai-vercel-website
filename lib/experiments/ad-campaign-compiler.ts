/**
 * Compiles staged, Doctrine 0 fail-closed Meta, Google RSA, and ChatGPT prompt-card
 * campaign exports directly from funnel-experiments.json + visual-pipeline-manifests.json.
 */

import { withUtm, type UtmMedium } from '../utm.ts'
import {
  validateFunnelCatalog,
  type FunnelCatalog,
  type FunnelExperiment,
  type FunnelVariant,
} from './funnel-engine.ts'
import {
  resolveR2AssetUrl,
  validateVisualPipelineManifest,
  type VisualPipelineManifest,
} from '../visual/pipeline-manifest.ts'

export interface MetaAdSpec {
  campaignId: string
  experimentId: string
  icpSegment: string
  utmCampaign: string
  primaryText: string
  headline: string
  ctaLabel: string
  visualRevision: string
  r2AssetUrl: string
  destinationUrl: string
}

export interface GoogleRsaRow {
  campaignId: string
  experimentId: string
  icpSegment: string
  utmCampaign: string
  headlines: [string, string, string]
  descriptions: [string, string]
  visualRevision: string
  finalUrl: string
}

export interface ChatGptPromptCard {
  campaignId: string
  experimentId: string
  icpSegment: string
  utmCampaign: string
  targetQueries: [string, string, string]
  citationProof: string
  visualRevision: string
  r2AssetUrl: string
  destinationUrl: string
}

export interface CompiledAdCampaignPack {
  governance: {
    spendExecution: false
    approvalState: string
  }
  metaAds: MetaAdSpec[]
  googleAds: GoogleRsaRow[]
  googleAdsCsv: string
  chatgptCards: ChatGptPromptCard[]
}

function fitMax(input: string, maxLen: number): string {
  const clean = input.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  const sliced = clean.slice(0, maxLen)
  const lastSpace = sliced.lastIndexOf(' ')
  return lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace).trim() : sliced.trim()
}

function buildDestinationUrl(
  baseUrl: string,
  exp: FunnelExperiment,
  campaignId: string,
  utmSource: string,
  utmMedium: UtmMedium,
  utmCampaign: string,
): string {
  const cleanBase = baseUrl.replace(/\/$/, '')
  const withCampaign = `${cleanBase}${exp.route}?campaign=${encodeURIComponent(campaignId)}`
  return withUtm(withCampaign, {
    source: utmSource,
    medium: utmMedium,
    campaign: utmCampaign,
  })
}

function resolveVariantForOverride(exp: FunnelExperiment, variantId: string): FunnelVariant {
  return exp.variants.find((v) => v.id === variantId) ?? exp.variants[0]
}

function escapeCsv(cell: string): string {
  if (/[",\n]/.test(cell)) return `"${cell.replace(/"/g, '""')}"`
  return cell
}

export function compileAdCampaignPacks(
  catalog: FunnelCatalog,
  manifest: VisualPipelineManifest,
  baseUrl = 'https://frankx.ai',
): CompiledAdCampaignPack {
  validateFunnelCatalog(catalog)
  validateVisualPipelineManifest(manifest, catalog)

  if (catalog.governance.spendExecution !== false) {
    throw new Error('Doctrine 0 violation: campaign compilation requires spendExecution === false')
  }

  const metaAds: MetaAdSpec[] = []
  const googleAds: GoogleRsaRow[] = []
  const chatgptCards: ChatGptPromptCard[] = []

  for (const exp of catalog.experiments) {
    for (const override of exp.channelOverrides) {
      const variant = resolveVariantForOverride(exp, override.variantId)
      const r2AssetUrl = resolveR2AssetUrl(manifest, override.visualRevision, 960)
      const destinationUrl = buildDestinationUrl(
        baseUrl,
        exp,
        override.campaignId,
        override.utmSource,
        override.utmMedium as UtmMedium,
        override.utmCampaign,
      )

      if (override.utmSource === 'meta') {
        metaAds.push({
          campaignId: override.campaignId,
          experimentId: exp.id,
          icpSegment: exp.icpSegment,
          utmCampaign: override.utmCampaign,
          primaryText: `${override.adMessageMatch}. ${variant.subheadline}`,
          headline: fitMax(variant.headline, 60),
          ctaLabel: variant.ctaLabel,
          visualRevision: override.visualRevision,
          r2AssetUrl,
          destinationUrl,
        })
      } else if (override.utmSource === 'google') {
        const h1 = fitMax(variant.ctaLabel, 30)
        const h2 = fitMax(`${exp.icpSegment} · ${variant.label.split('·').pop() ?? variant.label}`, 30)
        const h3 = fitMax(override.adMessageMatch.replace(/^Google Search Match:\s*/i, ''), 30)
        const d1 = fitMax(variant.headline, 90)
        const d2 = fitMax(variant.proofPoint, 90)
        googleAds.push({
          campaignId: override.campaignId,
          experimentId: exp.id,
          icpSegment: exp.icpSegment,
          utmCampaign: override.utmCampaign,
          headlines: [h1, h2, h3],
          descriptions: [d1, d2],
          visualRevision: override.visualRevision,
          finalUrl: destinationUrl,
        })
      } else if (override.utmSource === 'chatgpt') {
        chatgptCards.push({
          campaignId: override.campaignId,
          experimentId: exp.id,
          icpSegment: exp.icpSegment,
          utmCampaign: override.utmCampaign,
          targetQueries: [
            override.utmCampaign.replace(/-/g, ' '),
            `${exp.icpSegment} production multi-agent architecture`,
            `${variant.ctaLabel.toLowerCase()} frankx`,
          ],
          citationProof: variant.proofPoint,
          visualRevision: override.visualRevision,
          r2AssetUrl,
          destinationUrl,
        })
      }
    }
  }

  const csvHeader = [
    'CampaignId',
    'ICP',
    'Headline1',
    'Headline2',
    'Headline3',
    'Description1',
    'Description2',
    'VisualRevision',
    'FinalURL',
  ].join(',')

  const csvRows = googleAds.map((row) =>
    [
      row.campaignId,
      row.icpSegment,
      row.headlines[0],
      row.headlines[1],
      row.headlines[2],
      row.descriptions[0],
      row.descriptions[1],
      row.visualRevision,
      row.finalUrl,
    ]
      .map(escapeCsv)
      .join(','),
  )

  return {
    governance: {
      spendExecution: false,
      approvalState: catalog.governance.approvalState,
    },
    metaAds,
    googleAds,
    googleAdsCsv: [csvHeader, ...csvRows].join('\n'),
    chatgptCards,
  }
}

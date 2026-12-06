/**
 * Visual Pipelines Version Control (`starlight.visual_pipeline_manifest.v1`).
 * Keeps lightweight content-addressed manifests in Git while immutable binaries live in Cloudflare R2.
 */

import type { FunnelCatalog } from '../experiments/funnel-engine.ts'

export type VisualOriginTool =
  | 'svg-compiler'
  | 'native-generate-image'
  | 'nanobanana'
  | 'higgsfield-plan-gated'

export interface VisualPipelineEntry {
  revisionId: string
  brand: string
  collection: string
  slug: string
  r2Key: string
  sha256: string
  widths: number[]
  format: 'avif' | 'webp' | 'svg'
  originTool: VisualOriginTool
  higgsfieldPlanId: string | null
  previousRevision: string | null
  alt: string
}

export interface VisualPipelineManifest {
  schemaVersion: 'starlight.visual_pipeline_manifest.v1'
  updatedAt: string
  cdnBaseUrl: string
  r2Bucket: string
  entries: VisualPipelineEntry[]
}

export interface RollbackPatch {
  fromRevision: string
  toRevision: string
  r2KeyBefore: string
  r2KeyAfter: string
  oneLineJsonDiff: string
}

const REVISION_RE = /^v\d+@[a-z0-9-]+$/i
const SHA256_RE = /^[a-f0-9]{64}$/

export function validateVisualPipelineManifest(
  manifest: VisualPipelineManifest,
  funnelCatalog?: FunnelCatalog,
): void {
  if (manifest.schemaVersion !== 'starlight.visual_pipeline_manifest.v1') {
    throw new Error(`Unsupported visual manifest schema: ${manifest.schemaVersion}`)
  }
  if (!manifest.cdnBaseUrl.startsWith('https://')) {
    throw new Error(`Manifest cdnBaseUrl must use HTTPS: ${manifest.cdnBaseUrl}`)
  }
  if (!Array.isArray(manifest.entries) || manifest.entries.length === 0) {
    throw new Error('Visual pipeline manifest must contain at least one entry')
  }

  const byId = new Map<string, VisualPipelineEntry>()
  const seenKeys = new Set<string>()

  for (const entry of manifest.entries) {
    if (!REVISION_RE.test(entry.revisionId)) {
      throw new Error(`Invalid revisionId format: ${entry.revisionId}`)
    }
    if (byId.has(entry.revisionId)) {
      throw new Error(`Duplicate visual revisionId: ${entry.revisionId}`)
    }
    if (!SHA256_RE.test(entry.sha256)) {
      throw new Error(`Visual revision ${entry.revisionId} must define a 64-char lowercase sha256`)
    }
    const shortHash = entry.sha256.slice(0, 12)
    if (entry.r2Key.startsWith('/')) {
      throw new Error(`Visual revision ${entry.revisionId} r2Key must not start with "/"`)
    }
    if (!entry.r2Key.includes(shortHash)) {
      throw new Error(
        `Visual revision ${entry.revisionId} r2Key "${entry.r2Key}" must embed immutable checksum prefix "${shortHash}"`,
      )
    }
    if (seenKeys.has(entry.r2Key)) {
      throw new Error(`Duplicate content-addressed r2Key: ${entry.r2Key}`)
    }
    if (entry.originTool === 'higgsfield-plan-gated' && !entry.higgsfieldPlanId) {
      throw new Error(
        `Higgsfield gate violation: ${entry.revisionId} requires an approved higgsfieldPlanId`,
      )
    }
    if (!entry.alt || !entry.alt.trim()) {
      throw new Error(`Visual revision ${entry.revisionId} requires non-empty accessible alt text`)
    }
    seenKeys.add(entry.r2Key)
    byId.set(entry.revisionId, entry)
  }

  for (const entry of manifest.entries) {
    if (entry.previousRevision !== null && !byId.has(entry.previousRevision)) {
      throw new Error(
        `Visual revision ${entry.revisionId} references missing previousRevision "${entry.previousRevision}"`,
      )
    }
  }

  if (funnelCatalog) {
    for (const exp of funnelCatalog.experiments) {
      for (const variant of exp.variants) {
        if (!byId.has(variant.visualRevision)) {
          throw new Error(
            `Funnel variant ${exp.id}/${variant.id} references unregistered visualRevision "${variant.visualRevision}"`,
          )
        }
      }
      for (const override of exp.channelOverrides) {
        if (!byId.has(override.visualRevision)) {
          throw new Error(
            `Channel override ${override.campaignId} references unregistered visualRevision "${override.visualRevision}"`,
          )
        }
      }
    }
  }
}

export function resolveR2AssetUrl(
  manifest: VisualPipelineManifest,
  revisionId: string,
  width = 960,
): string {
  const entry = manifest.entries.find((item) => item.revisionId === revisionId)
  if (!entry) {
    throw new Error(`Unknown visualRevision: ${revisionId}`)
  }
  const base = `${manifest.cdnBaseUrl.replace(/\/$/, '')}/${entry.r2Key}`
  if (entry.format === 'svg') return base
  return `${base}?w=${width}`
}

export function computeRollbackPatch(
  manifest: VisualPipelineManifest,
  revisionId: string,
): RollbackPatch {
  const current = manifest.entries.find((item) => item.revisionId === revisionId)
  if (!current) {
    throw new Error(`Cannot compute rollback for unknown visualRevision: ${revisionId}`)
  }
  if (!current.previousRevision) {
    throw new Error(`Visual revision ${revisionId} has no previousRevision to roll back to`)
  }
  const target = manifest.entries.find((item) => item.revisionId === current.previousRevision)
  if (!target) {
    throw new Error(`Target rollback revision "${current.previousRevision}" not found in manifest`)
  }
  return {
    fromRevision: current.revisionId,
    toRevision: target.revisionId,
    r2KeyBefore: current.r2Key,
    r2KeyAfter: target.r2Key,
    oneLineJsonDiff: `- "visualRevision": "${current.revisionId}"\n+ "visualRevision": "${target.revisionId}"`,
  }
}

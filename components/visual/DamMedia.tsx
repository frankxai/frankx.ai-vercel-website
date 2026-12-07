import { buildDamTransformUrl } from './media-contracts'

export interface DamMediaProps {
  assetName?: string
  spec?: string
  alt: string
  caption: string
  rightsLabel: string
  width?: number
  height?: number
  fallbackLabel?: string
}

/**
 * Typed media specimen container over `media.starlightintelligence.ai` (Starlight DAM).
 * Preserves explicit dimensions and an editorial specimen plate when no public DAM asset key is set.
 */
export function DamMedia({
  assetName,
  spec = 'w=1200,fit=cover',
  alt,
  caption,
  rightsLabel,
  width = 1200,
  height = 675,
  fallbackLabel = 'Specimen plate held pending DAM key',
}: DamMediaProps) {
  const src = assetName ? buildDamTransformUrl(spec, assetName) : null

  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-space)]">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex aspect-video w-full flex-col justify-between bg-[var(--bg-elevated)] p-6 sm:p-8"
        >
          <span className="text-xs text-[var(--text-tertiary)]">{rightsLabel}</span>
          <p className="max-w-lg text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {fallbackLabel}
          </p>
          <span className="text-xs text-[var(--text-tertiary)]">Aspect 16:9 · starlight-dam contract</span>
        </div>
      )}
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
        <span>{caption}</span>
        <span className="text-[var(--text-tertiary)]">{rightsLabel}</span>
      </figcaption>
    </figure>
  )
}

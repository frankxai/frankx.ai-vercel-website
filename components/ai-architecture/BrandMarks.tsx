import type { ReactElement } from 'react'
import type { BrandMarkId } from '@/types/architecture-spec'

const BRAND_LABELS: Record<BrandMarkId, string> = {
  anthropic: 'Anthropic',
  openai: 'OpenAI',
  google: 'Google Gemini',
  cloudflare: 'Cloudflare',
  supabase: 'Supabase',
  vercel: 'Vercel',
  elevenlabs: 'ElevenLabs',
  starlight: 'Starlight',
  github: 'GitHub',
}

const BRAND_MONOGRAMS: Record<BrandMarkId, string> = {
  anthropic: 'ANT',
  openai: 'OAI',
  google: 'GEM',
  cloudflare: 'CF',
  supabase: 'SUP',
  vercel: 'VCL',
  elevenlabs: '11L',
  starlight: 'SL',
  github: 'GH',
}

/**
 * First-party Starlight emblem is rendered as an SVG mark. Third-party vendors
 * render as crisp monospace codes/labels rather than invented geometric
 * substitutes, avoiding unverified trademark approximations.
 */
export function BrandMarkIcon({
  id,
  size = 16,
  className = '',
}: {
  id: BrandMarkId
  size?: number
  className?: string
}): ReactElement {
  if (id === 'starlight') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <circle cx="12" cy="12" r="7.8" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
        <path
          d="M12 5.2 13.7 10.3 18.8 12 13.7 13.7 12 18.8 10.3 13.7 5.2 12 10.3 10.3 12 5.2Z"
          fill="currentColor"
        />
      </svg>
    )
  }

  const label = BRAND_MONOGRAMS[id] ?? String(id).slice(0, 3).toUpperCase()
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded border border-white/15 bg-white/[0.04] px-1 font-mono text-[8px] font-medium leading-none tracking-wider text-slate-300 ${className}`}
      style={{ height: size }}
    >
      {label}
    </span>
  )
}

export function BrandLabelPill({ id }: { id: BrandMarkId }): ReactElement {
  const label = BRAND_LABELS[id] ?? String(id)
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300">
      {id === 'starlight' ? <BrandMarkIcon id="starlight" size={12} className="text-slate-200" /> : null}
      <span>{label}</span>
    </span>
  )
}

export function getBrandLabel(id: BrandMarkId): string {
  return BRAND_LABELS[id] ?? String(id)
}

export function getBrandMonogram(id: BrandMarkId): string {
  return BRAND_MONOGRAMS[id] ?? String(id).slice(0, 3).toUpperCase()
}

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

/**
 * Restrained geometric vendor marks for diagram nodes and alignment badges.
 * Rendered purely as crisp inline SVG paths; any unrecognized vendor falls back
 * to a monospace text pill rather than an invented or AI-generated logo.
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
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  }

  switch (id) {
    case 'anthropic':
      return (
        <svg {...props}>
          <path d="M13.6 4.5h2.7l5 15h-2.8l-1.1-3.4h-5.6l-1.1 3.4H8l5-15Zm.9 9.2-2-6.2-2 6.2h4Z" fill="currentColor" opacity="0.92" />
          <path d="M6.4 4.5h2.4l-5 15H1.2l5.2-15Z" fill="currentColor" opacity="0.62" />
        </svg>
      )
    case 'openai':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 3.8v16.4M4.9 7.9l14.2 8.2M19.1 7.9L4.9 16.1" stroke="currentColor" strokeWidth="1.35" opacity="0.72" />
          <circle cx="12" cy="12" r="2.8" fill="#0a0a0b" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )
    case 'google':
      return (
        <svg {...props}>
          <path d="M12 3.2c1.2 4.4 4.4 7.6 8.8 8.8-4.4 1.2-7.6 4.4-8.8 8.8-1.2-4.4-4.4-7.6-8.8-8.8 4.4-1.2 7.6-4.4 8.8-8.8Z" fill="currentColor" />
        </svg>
      )
    case 'cloudflare':
      return (
        <svg {...props}>
          <path d="M6.8 16.8h10.8a3.2 3.2 0 0 0 .5-6.36 4.7 4.7 0 0 0-8.98-.9 3.6 3.6 0 0 0-2.32 7.26Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M16.5 16.8h3.4a2.1 2.1 0 0 0 .3-4.18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      )
    case 'supabase':
      return (
        <svg {...props}>
          <path d="M13.3 3.2 5.4 13h6.4l-1.1 7.8 7.9-9.8h-6.4l1.1-7.8Z" fill="currentColor" />
        </svg>
      )
    case 'vercel':
      return (
        <svg {...props}>
          <path d="M12 4.2 21 19.8H3L12 4.2Z" fill="currentColor" />
        </svg>
      )
    case 'elevenlabs':
      return (
        <svg {...props}>
          <rect x="7" y="4.5" width="3.5" height="15" rx="0.8" fill="currentColor" />
          <rect x="13.5" y="4.5" width="3.5" height="15" rx="0.8" fill="currentColor" />
        </svg>
      )
    case 'github':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9.5" cy="11.5" r="1.2" fill="currentColor" />
          <circle cx="14.5" cy="11.5" r="1.2" fill="currentColor" />
          <path d="M9 15.8c1.1 1 4.9 1 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'starlight':
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="7.8" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
          <path d="M12 5.2 13.7 10.3 18.8 12 13.7 13.7 12 18.8 10.3 13.7 5.2 12 10.3 10.3 12 5.2Z" fill="currentColor" />
        </svg>
      )
  }
}

export function BrandLabelPill({ id }: { id: BrandMarkId }): ReactElement {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300">
      <BrandMarkIcon id={id} size={12} className="text-slate-200" />
      <span>{BRAND_LABELS[id]}</span>
    </span>
  )
}

export function getBrandLabel(id: BrandMarkId): string {
  return BRAND_LABELS[id]
}

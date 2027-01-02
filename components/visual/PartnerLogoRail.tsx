export interface PartnerLogoItem {
  name: string
  role: string
  mark: 'cloudflare' | 'vercel' | 'anthropic' | 'github' | 'stripe' | 'supabase' | 'figma' | 'suno'
}

const DEFAULT_PARTNERS: PartnerLogoItem[] = [
  { name: 'Cloudflare', role: 'Edge runtime & R2 media', mark: 'cloudflare' },
  { name: 'Vercel', role: 'Web app & AI SDK', mark: 'vercel' },
  { name: 'Anthropic', role: 'Claude reasoning & MCP', mark: 'anthropic' },
  { name: 'GitHub', role: 'Source & release checks', mark: 'github' },
  { name: 'Supabase', role: 'Postgres & entitlements', mark: 'supabase' },
  { name: 'Stripe', role: 'Checkout when enabled', mark: 'stripe' },
  { name: 'Figma', role: 'Design MCP & tokens', mark: 'figma' },
  { name: 'Suno', role: 'Audio reference work', mark: 'suno' },
]

function PartnerSvg({ mark }: { mark: PartnerLogoItem['mark'] }) {
  switch (mark) {
    case 'vercel':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 4L21 20H3L12 4Z" />
        </svg>
      )
    case 'cloudflare':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden="true">
          <path d="M6.5 17.5h11a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8.2 9.4 4 4 0 0 0 6.5 17.5Z" />
        </svg>
      )
    case 'anthropic':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.7" aria-hidden="true">
          <path d="M7 19L12 5l5 14M9 14h6" />
        </svg>
      )
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M9.5 17v-2.2a2.6 2.6 0 0 1 .7-1.9c-2.3-.3-4.2-1.2-4.2-4.1a3.2 3.2 0 0 1 .9-2.3 3 3 0 0 1 .1-2.2s.8-.2 2.4.9a8.2 8.2 0 0 1 4.4 0c1.6-1.1 2.4-.9 2.4-.9a3 3 0 0 1 .1 2.2 3.2 3.2 0 0 1 .9 2.3c0 2.9-1.9 3.8-4.2 4.1a2.6 2.6 0 0 1 .7 1.9V17" />
        </svg>
      )
    case 'stripe':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.7" aria-hidden="true">
          <path d="M16 7.5c-1.2-.8-2.6-1-3.9-1-2.5 0-4.1 1.1-4.1 2.9 0 3.4 5.8 2.2 5.8 5.2 0 1-.9 1.9-2.8 1.9-1.4 0-2.9-.5-4-1.3" />
        </svg>
      )
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.7" aria-hidden="true">
          <path d="M13 3L5 14h7l-1 7 8-11h-7l1-7Z" />
        </svg>
      )
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden="true">
          <rect x="7" y="3" width="5" height="6" rx="2.5" />
          <rect x="12" y="3" width="5" height="6" rx="2.5" />
          <rect x="7" y="9" width="5" height="6" rx="2.5" />
          <circle cx="14.5" cy="12" r="2.5" />
          <path d="M7 17.5A2.5 2.5 0 0 1 9.5 15H12v2.5a2.5 2.5 0 0 1-5 0Z" />
        </svg>
      )
    case 'suno':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden="true">
          <path d="M9 17V6l9-2v11" />
          <circle cx="6.5" cy="17.5" r="2.5" />
          <circle cx="15.5" cy="15.5" r="2.5" />
        </svg>
      )
  }
}

/**
 * Monochrome infrastructure integration rail rendered with truthful framing
 * (compatible tooling listed by runtime role, never implied endorsement).
 */
export function PartnerLogoRail({
  title = 'Compatible infrastructure and creative tools',
  partners = DEFAULT_PARTNERS,
}: {
  title?: string
  partners?: PartnerLogoItem[]
}) {
  return (
    <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-space)] py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 text-xs text-[var(--text-tertiary)]">
        <p>{title}</p>
        <p>Integrations listed by runtime role · no implied endorsement</p>
      </div>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--border-default)] sm:grid-cols-4">
        {partners.map((partner) => (
          <li
            key={partner.name}
            className="flex items-start gap-3 bg-[var(--bg-elevated)] p-4 text-[var(--text-primary)]"
          >
            <span className="mt-0.5 shrink-0 text-[var(--text-secondary)]">
              <PartnerSvg mark={partner.mark} />
            </span>
            <span>
              <span className="block text-sm font-medium text-[var(--text-primary)]">{partner.name}</span>
              <span className="block text-xs text-[var(--text-tertiary)]">{partner.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

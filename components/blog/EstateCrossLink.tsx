import Link from 'next/link'
import { ArrowUpRight, Compass } from 'lucide-react'
import estateNetwork from '@/data/estate-network.json'

export interface EstateLinkItem {
  site: string
  label: string
  url: string
  reason?: string
}

interface EstateCrossLinkProps {
  slug: string
  category?: string
  explicitLinks?: EstateLinkItem[]
}

function resolveEstateLinks(
  slug: string,
  category: string | undefined,
  explicitLinks: EstateLinkItem[] | undefined
): EstateLinkItem[] {
  if (explicitLinks && explicitLinks.length > 0) {
    return explicitLinks.slice(0, 3)
  }

  const haystack = `${slug} ${category || ''}`.toLowerCase()
  const matched: EstateLinkItem[] = []
  const seenUrls = new Set<string>()

  for (const rule of estateNetwork.topicRules) {
    if (rule.match.some((token) => haystack.includes(token))) {
      for (const link of rule.links) {
        if (!seenUrls.has(link.url) && matched.length < 3) {
          seenUrls.add(link.url)
          matched.push(link)
        }
      }
    }
  }

  return matched
}

export default function EstateCrossLink({
  slug,
  category,
  explicitLinks,
}: EstateCrossLinkProps) {
  const links = resolveEstateLinks(slug, category, explicitLinks)
  if (links.length === 0) return null

  return (
    <section
      aria-labelledby="estate-network-heading"
      className="mt-12 border-t border-white/10 pt-8"
    >
      <div className="mb-4 flex items-center gap-2">
        <Compass className="h-4 w-4 text-cyan-400" aria-hidden="true" />
        <h3
          id="estate-network-heading"
          className="text-sm font-semibold uppercase tracking-[0.25em] text-white/60"
        >
          Across the network
        </h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((item) => {
          const isExternal = item.url.startsWith('http')
          const cardClass =
            'group flex h-full flex-col justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-cyan-500/30 hover:bg-white/[0.04]'

          const inner = (
            <>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-cyan-300/80">
                  {item.site}
                </p>
                <p className="mt-1.5 text-sm font-medium text-white/85 group-hover:text-white">
                  {item.label}
                </p>
                {item.reason ? (
                  <p className="mt-1 text-xs leading-relaxed text-white/50">
                    {item.reason}
                  </p>
                ) : null}
              </div>
              <ArrowUpRight
                className="mt-3 h-4 w-4 text-white/30 transition-colors group-hover:text-cyan-300"
                aria-hidden="true"
              />
            </>
          )

          if (isExternal) {
            return (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClass}
              >
                {inner}
              </a>
            )
          }

          return (
            <Link key={item.url} href={item.url} className={cardClass}>
              {inner}
            </Link>
          )
        })}
      </div>
    </section>
  )
}

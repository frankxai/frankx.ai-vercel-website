import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { focusRing, heading, ink, shell, soft, textLink } from './style'

type AtlasSite = {
  mark: string
  markImage?: string
  markTone: string
  name: string
  description: string
  domain: string
  href: string
  external?: boolean
}

type AtlasBand = {
  id: string
  title: string
  note: string
  sites: AtlasSite[]
}

const bands: AtlasBand[] = [
  {
    id: 'practice',
    title: 'Practice',
    note: 'Architecture, open-source skills and published research',
    sites: [
      {
        mark: 'AA',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        name: 'AI Architecture',
        description: 'Reference designs, MCP control planes and starter repos for production agents.',
        domain: '/ai-architecture',
        href: '/ai-architecture',
      },
      {
        mark: 'OS',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        name: 'Agentic Creator OS',
        description: 'Portable Claude Code skills, commands and repeatable studio workflows.',
        domain: '/acos',
        href: '/acos',
      },
      {
        mark: 'LB',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        name: 'Library',
        description: 'Curated book reviews, primary passages and linked mental models.',
        domain: '/library',
        href: '/library',
      },
    ],
  },
  {
    id: 'worlds',
    title: 'Worlds',
    note: 'Creative IP, music practice and playable browser instruments',
    sites: [
      {
        mark: 'AR',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        name: 'Arcanea',
        description: 'Original storyworld, creative education and interactive worldbuilding.',
        domain: 'arcanea.ai',
        href: 'https://www.arcanea.ai',
        external: true,
      },
      {
        mark: 'VO',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        name: 'Vibe OS',
        description: 'Creative production practice pairing songs, prompts and releases.',
        domain: '/products/vibe-os',
        href: '/products/vibe-os',
      },
      {
        mark: 'ML',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        name: 'Music Lab',
        description: 'Original tracks and playable piano, violin, drums and pads in your browser.',
        domain: '/music',
        href: '/music',
      },
    ],
  },
  {
    id: 'ventures',
    title: 'Ventures',
    note: 'Operating platforms, creator studio and revenue systems',
    sites: [
      {
        mark: 'SI',
        markImage: '/images/home/starlight-orbital-mark.webp',
        markTone: 'text-[#93c5fd] border-white/15',
        name: 'Starlight Intelligence',
        description: 'Cross-vendor verification, memory routing and intelligence infrastructure.',
        domain: 'starlightintelligence.org',
        href: 'https://starlightintelligence.org',
        external: true,
      },
      {
        mark: 'GC',
        markTone: 'text-[#67e8f9] border-[#67e8f9]/25',
        name: 'GenCreator',
        description: 'Turns one source idea into reviewed campaign, article and video drafts.',
        domain: 'gencreator.ai',
        href: 'https://gencreator.ai',
        external: true,
      },
      {
        mark: 'AI',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        name: 'Agentic Income',
        description: 'Packaged workflow blueprints and starter kits for independent founders.',
        domain: 'agenticincome.ai',
        href: 'https://www.agenticincome.ai',
        external: true,
      },
    ],
  },
]

function AtlasCard({ site }: { site: AtlasSite }) {
  const cardClass = `group flex h-full flex-col gap-5 rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.015))] p-6 transition-[border-color,background-color] duration-200 hover:border-[#6ee7b7]/35 hover:bg-white/[0.05] ${focusRing}`
  const inner = (
    <>
      <div className="flex items-center justify-between gap-4">
        <span
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#0d1112] font-mono text-base font-semibold ${site.markTone}`}
          aria-hidden="true"
        >
          {site.markImage ? (
            <Image src={site.markImage} alt="" width={44} height={44} className="h-full w-full object-cover" />
          ) : (
            site.mark
          )}
        </span>
        <span className="inline-flex items-center gap-2 text-base text-[#b4bcc4]">
          <span className="h-2 w-2 rounded-full bg-[#6ee7b7]" aria-hidden="true" />
          Live
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className={`font-serif text-2xl leading-snug ${ink}`}>{site.name}</h3>
        <p className={`text-base leading-relaxed ${soft}`}>{site.description}</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-base text-[#b4bcc4]">
        <span className="truncate font-mono">{site.domain}</span>
        {site.external ? (
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[#6ee7b7] transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        ) : (
          <ArrowRight className="h-5 w-5 shrink-0 text-[#6ee7b7] transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        )}
      </div>
    </>
  )

  return site.external ? (
    <a href={site.href} target="_blank" rel="noopener noreferrer" className={cardClass}>
      {inner}
    </a>
  ) : (
    <Link href={site.href} className={cardClass}>
      {inner}
    </Link>
  )
}

export function EcosystemAtlas() {
  return (
    <section
      data-home-section="atlas"
      aria-labelledby="studio-atlas"
      className="border-t border-white/10 bg-[#0a0a0b] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-12`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 id="studio-atlas" className={heading}>
              Nine connected sites and systems
            </h2>
            <p className={`text-pretty text-lg leading-relaxed ${soft}`}>
              One studio split by job: architecture practice, creative worlds and live operating ventures. Every card
              opens straight to its home.
            </p>
          </div>
          <Link href="/ecosystem" className={textLink}>
            Explore the full ecosystem <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-12">
          {bands.map((band) => (
            <div key={band.id} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1 border-b border-white/10 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-xl font-medium text-[#6ee7b7]">{band.title}</h3>
                <p className={`text-base ${soft}`}>{band.note}</p>
              </div>
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {band.sites.map((site) => (
                  <li key={site.name}>
                    <AtlasCard site={site} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

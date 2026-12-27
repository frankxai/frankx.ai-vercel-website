import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { focusRing, heading, ink, shell, soft, textLink } from './style'

type AtlasIconKey =
  | 'architecture'
  | 'acos'
  | 'library'
  | 'arcanea'
  | 'vibe'
  | 'music'
  | 'gencreator'
  | 'income'

type AtlasSite = {
  icon?: AtlasIconKey
  markImage?: string
  markTone: string
  hoverBorder: string
  arrowTone: string
  name: string
  description: string
  domain: string
  href: string
  external?: boolean
}

type AtlasBand = {
  id: string
  number: string
  title: string
  titleTone: string
  note: string
  sites: AtlasSite[]
}

function AtlasMark({ icon }: { icon: AtlasIconKey }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'h-5 w-5',
    'aria-hidden': true as const,
  }
  switch (icon) {
    case 'architecture':
      return (
        <svg {...props}>
          <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
          <path d="m4 12 8 4.5 8-4.5" />
          <path d="m4 16.5 8 4.5 8-4.5" />
        </svg>
      )
    case 'acos':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="m8 9 3 3-3 3" />
          <path d="M13.5 15H16" />
        </svg>
      )
    case 'library':
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22.5v-17Z" />
          <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22.5v-17Z" />
        </svg>
      )
    case 'arcanea':
      return (
        <svg {...props}>
          <path d="M12 2.5 14.8 9.2 21.5 12l-6.7 2.8L12 21.5l-2.8-6.7L2.5 12l6.7-2.8L12 2.5Z" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      )
    case 'vibe':
      return (
        <svg {...props}>
          <path d="M4 13v-2" />
          <path d="M8 17V7" />
          <path d="M12 20V4" />
          <path d="M16 16V8" />
          <path d="M20 13v-2" />
        </svg>
      )
    case 'music':
      return (
        <svg {...props}>
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </svg>
      )
    case 'gencreator':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.5v5.5" />
          <path d="M20.5 12H15" />
          <path d="M12 20.5V15" />
          <path d="M3.5 12H9" />
        </svg>
      )
    case 'income':
      return (
        <svg {...props}>
          <path d="M4 19h16" />
          <path d="M6 19v-5h3v5" />
          <path d="M11 19v-9h3v9" />
          <path d="M16 19V7l4 0" />
          <path d="m14 9 4-4 2.5 2.5" />
        </svg>
      )
  }
}

const bands: AtlasBand[] = [
  {
    id: 'practice',
    number: '01',
    title: 'Practice',
    titleTone: 'text-[#6ee7b7]',
    note: 'Architecture, open-source skills and published research',
    sites: [
      {
        icon: 'architecture',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        hoverBorder: 'hover:border-[#6ee7b7]/40',
        arrowTone: 'text-[#6ee7b7]',
        name: 'AI Architecture',
        description: 'Reference designs, MCP control planes and starter repos for production agents.',
        domain: '/ai-architecture',
        href: '/ai-architecture',
      },
      {
        icon: 'acos',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        hoverBorder: 'hover:border-[#6ee7b7]/40',
        arrowTone: 'text-[#6ee7b7]',
        name: 'Agentic Creator OS',
        description: 'Portable Claude Code skills, commands and repeatable studio workflows.',
        domain: '/acos',
        href: '/acos',
      },
      {
        icon: 'library',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        hoverBorder: 'hover:border-[#6ee7b7]/40',
        arrowTone: 'text-[#6ee7b7]',
        name: 'Library',
        description: 'Curated book reviews, primary passages and linked mental models.',
        domain: '/library',
        href: '/library',
      },
    ],
  },
  {
    id: 'worlds',
    number: '02',
    title: 'Worlds',
    titleTone: 'text-[#e9b06a]',
    note: 'Creative IP, music practice and playable browser instruments',
    sites: [
      {
        icon: 'arcanea',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        hoverBorder: 'hover:border-[#e9b06a]/45',
        arrowTone: 'text-[#e9b06a]',
        name: 'Arcanea',
        description: 'Original storyworld, creative education and interactive worldbuilding.',
        domain: 'arcanea.ai',
        href: 'https://www.arcanea.ai',
        external: true,
      },
      {
        icon: 'vibe',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        hoverBorder: 'hover:border-[#e9b06a]/45',
        arrowTone: 'text-[#e9b06a]',
        name: 'Vibe OS',
        description: 'Creative production practice pairing songs, prompts and releases.',
        domain: '/products/vibe-os',
        href: '/products/vibe-os',
      },
      {
        icon: 'music',
        markTone: 'text-[#e9b06a] border-[#e9b06a]/25',
        hoverBorder: 'hover:border-[#e9b06a]/45',
        arrowTone: 'text-[#e9b06a]',
        name: 'Music Lab',
        description: 'Original tracks and playable piano, violin, drums and pads in your browser.',
        domain: '/music',
        href: '/music',
      },
    ],
  },
  {
    id: 'ventures',
    number: '03',
    title: 'Ventures',
    titleTone: 'text-[#67e8f9]',
    note: 'Operating platforms, creator studio and revenue systems',
    sites: [
      {
        markImage: '/images/home/starlight-orbital-mark.webp',
        markTone: 'text-[#93c5fd] border-white/15',
        hoverBorder: 'hover:border-[#67e8f9]/40',
        arrowTone: 'text-[#67e8f9]',
        name: 'Starlight Intelligence',
        description: 'Cross-vendor verification, memory routing and intelligence infrastructure.',
        domain: 'starlightintelligence.org',
        href: 'https://starlightintelligence.org',
        external: true,
      },
      {
        icon: 'gencreator',
        markTone: 'text-[#67e8f9] border-[#67e8f9]/25',
        hoverBorder: 'hover:border-[#67e8f9]/40',
        arrowTone: 'text-[#67e8f9]',
        name: 'GenCreator',
        description: 'Turns one source idea into reviewed campaign, article and video drafts.',
        domain: 'gencreator.ai',
        href: 'https://gencreator.ai',
        external: true,
      },
      {
        icon: 'income',
        markTone: 'text-[#6ee7b7] border-[#6ee7b7]/25',
        hoverBorder: 'hover:border-[#6ee7b7]/40',
        arrowTone: 'text-[#6ee7b7]',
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
  const cardClass = `group relative flex h-full flex-col gap-5 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.048),rgba(255,255,255,0.015))] p-6 transition-[border-color,background-color] duration-200 hover:bg-white/[0.05] ${site.hoverBorder} ${focusRing}`
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <div className="flex items-center justify-between gap-4">
        <span
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#0d1112] ${site.markTone}`}
          aria-hidden="true"
        >
          {site.markImage ? (
            <Image src={site.markImage} alt="" width={44} height={44} className="h-full w-full object-cover" />
          ) : site.icon ? (
            <AtlasMark icon={site.icon} />
          ) : null}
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
          <ArrowUpRight className={`h-5 w-5 shrink-0 ${site.arrowTone} transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5`} aria-hidden="true" />
        ) : (
          <ArrowRight className={`h-5 w-5 shrink-0 ${site.arrowTone} transition-transform duration-200 motion-safe:group-hover:translate-x-0.5`} aria-hidden="true" />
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
                <h3 className={`flex items-baseline gap-2 text-xl font-medium ${band.titleTone}`}>
                  <span className="font-mono text-base text-[#b4bcc4]">{band.number} ·</span>
                  <span>{band.title}</span>
                </h3>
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

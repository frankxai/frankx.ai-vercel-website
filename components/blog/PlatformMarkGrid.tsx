import Image from 'next/image'

type Collection = 'ai-work-surfaces' | 'app-builders'

type Mark =
  | { name: string; src: string; width: number; height: number; status: 'verified-asset' }
  | { name: string; status: 'name-only' }

const collections: Record<Collection, { eyebrow: string; marks: Mark[] }> = {
  'ai-work-surfaces': {
    eyebrow: 'Tools for the comparison',
    marks: [
      { name: 'OpenAI', src: '/images/brands/openai.svg', width: 512, height: 126, status: 'verified-asset' },
      { name: 'Anthropic', src: '/images/brands/anthropic.svg', width: 512, height: 58, status: 'verified-asset' },
      { name: 'Google', src: '/images/brands/google.svg', width: 512, height: 168, status: 'verified-asset' },
      { name: 'xAI', src: '/images/logos/xai.svg', width: 24, height: 24, status: 'verified-asset' },
      { name: 'Meta', src: '/images/brands/meta.svg', width: 512, height: 104, status: 'verified-asset' },
      { name: 'Mistral AI', src: '/images/brands/official-2026/mistral-emblem.png', width: 1252, height: 893, status: 'verified-asset' },
    ],
  },
  'app-builders': {
    eyebrow: 'App-builder landscape named in this guide',
    marks: [
      { name: 'v0', src: '/images/brands/official-2026/v0-dark.svg', width: 252, height: 120, status: 'verified-asset' },
      { name: 'Replit', status: 'name-only' },
      { name: 'Lovable', src: '/images/brands/official-2026/lovable-full-white.png', width: 1920, height: 349, status: 'verified-asset' },
      { name: 'Bolt', status: 'name-only' },
      { name: 'Base44', status: 'name-only' },
    ],
  },
}

export default function PlatformMarkGrid({ collection }: { collection: Collection }) {
  const group = collections[collection]

  return (
    <figure className="my-10 overflow-hidden rounded-2xl border border-white/10 bg-[#070a0f] shadow-[0_24px_70px_rgba(0,0,0,0.42)]">
      <div className="border-b border-white/10 px-5 py-4 sm:px-7">
        <p className="m-0 text-base font-semibold text-emerald-200">
          {group.eyebrow}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-3">
        {group.marks.map((mark) => (
          <div
            key={mark.name}
            className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-3 bg-[#0a0d13] px-3 py-5"
          >
            {mark.status === 'verified-asset' ? (
              <Image
                src={mark.src}
                alt=""
                width={mark.width}
                height={mark.height}
                unoptimized
                className={`h-10 w-full max-w-[150px] object-contain ${mark.name === 'Meta' || mark.name === 'Google' ? 'rounded bg-white p-2' : ''}`}
              />
            ) : (
              <span className="text-xl font-semibold tracking-tight text-white">{mark.name}</span>
            )}
            {mark.status === 'verified-asset' && <span className="text-sm text-white/75">{mark.name}</span>}
          </div>
        ))}
      </div>
      <figcaption className="px-5 py-4 text-center text-sm leading-relaxed text-white/75 sm:px-7">
        Logos identify the tools in this guide. Their inclusion implies no endorsement.
      </figcaption>
    </figure>
  )
}

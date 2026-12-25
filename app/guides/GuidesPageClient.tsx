import Link from 'next/link'
import Image from 'next/image'
import type { GuideDoc } from '@/lib/guides'

type Guide = Pick<GuideDoc, 'slug' | 'title' | 'description' | 'readingTime' | 'image'>

const shelves = [
  {
    title: 'Images and film',
    slugs: ['higgsfield-ai-video-guide', 'higgsfield-ugc-product-video-workflow', 'midjourney-guide', 'image-generation-mastery', 'mini-me-storyboard', 'product-photography-ai', 'brand-identity-design'],
  },
  {
    title: 'Research and writing',
    slugs: ['wispr-flow', 'ai-writing-system', 'claude-anthropic-guide', 'openai-chatgpt-guide', 'perplexity-ai-guide', 'top-50-ai-prompts'],
  },
  {
    title: 'Voice and music',
    slugs: ['elevenlabs-voice-guide', 'suno-prompt-playbook', 'ai-music-production'],
  },
  {
    title: 'Running a business',
    slugs: ['modern-guide', 'skills-library-playbook', 'agent-collective-operating-system', 'founder-ai-stack-2026'],
  },
  {
    title: 'Community building',
    slugs: ['community-platform-for-creators', 'circle-community-onboarding', 'circle-mcp-ai-coach'],
  },
  {
    title: 'Building with agents',
    slugs: ['ai-agent-ready-website-checklist', 'claude-code-getting-started', 'multi-agent-orchestration', 'ai-automation-patterns'],
  },
]

const focus = 'rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300'

function GuideRow({ guide }: { guide: Guide }) {
  // The article title already labels the link. Keep a plain text row for unverified remote artwork.
  const hasCover = guide.image?.startsWith('/images/')
  return (
    <li className="border-t border-white/15 py-5">
      <Link href={`/guides/${guide.slug}`} className={`group grid items-start gap-x-4 gap-y-2 ${focus} ${hasCover ? 'grid-cols-[36%_1fr] sm:grid-cols-[14rem_1fr]' : 'grid-cols-1'}`}>
        {hasCover && (
          <span className="relative aspect-video overflow-hidden rounded-lg bg-white/5 sm:row-span-3">
            <Image src={guide.image!} fill alt="" sizes="(max-width: 640px) 36vw, 224px" className="object-contain" />
          </span>
        )}
        <h3 className="min-w-0 text-base font-semibold leading-snug tracking-tight text-white [overflow-wrap:anywhere] group-hover:text-emerald-200 sm:text-xl">{guide.title}</h3>
        <p className="col-span-full leading-relaxed text-white/75 sm:col-span-1">{guide.description}</p>
        <span className="col-span-full text-sm text-emerald-200 sm:col-span-1">{guide.readingTime}</span>
      </Link>
    </li>
  )
}

export default function GuidesPageClient({ guides }: { guides: Guide[] }) {
  const spotlight = guides.find(guide => guide.slug === 'the-friday-test')
  const remaining = guides.filter(guide => guide !== spotlight)
  const grouped = new Set(shelves.flatMap(section => section.slugs))
  const sections = [
    ...shelves.map(section => ({
      title: section.title,
      items: remaining.filter(guide => section.slugs.includes(guide.slug)),
    })),
    { title: 'More guides', items: remaining.filter(guide => !grouped.has(guide.slug)) },
  ]

  return (
    <div className="bg-[#0a0a0b] text-white">
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Creator guides</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
          Bring a script, a rough cut or a job you want your AI team to handle. Pick a guide and see how to test the result.
        </p>
        {spotlight && (
          <Link href={`/guides/${spotlight.slug}`} className={`group mt-8 grid items-center gap-5 md:grid-cols-[1.25fr_1fr] md:gap-10 ${focus}`}>
            {spotlight.image && (
              <span className="relative aspect-video overflow-hidden rounded-xl">
                <Image src={spotlight.image} fill alt="" priority sizes="(max-width: 768px) 100vw, 600px" className="object-contain" />
              </span>
            )}
            <div>
              <p className="text-sm font-medium text-emerald-200">Free exercise · No account required</p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{spotlight.title}</h2>
              <p className="mt-3 leading-relaxed text-white/75">{spotlight.description}</p>
              <span className="mt-5 inline-block rounded-full bg-emerald-200 px-5 py-3 font-semibold text-[#082c25] group-hover:bg-white">Try the Friday test</span>
            </div>
          </Link>
        )}
        {guides.length === 0 && <p className="mt-8">The guide library is empty. The video lessons below are still available.</p>}
        {sections.map(({ title, items }) => items.length ? (
          <section className="mt-14 max-w-4xl" key={title}>
            <h2 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
            <ul>{items.map(guide => <GuideRow key={guide.slug} guide={guide} />)}</ul>
          </section>
        ) : null)}
        <nav aria-label="Further learning" className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-5 text-emerald-200">
          {[
            ['/learn/claude-mastery', 'Claude lessons'], ['/learn/gemini-mastery', 'Gemini lessons'],
            ['/learn', 'All video lessons'], ['/resources', 'Free resources'], ['/products', 'Products'],
          ].map(([href, label]) => <Link key={href} href={href} className={`py-3 underline underline-offset-4 ${focus}`}>{label}</Link>)}
        </nav>
      </div>
    </div>
  )
}

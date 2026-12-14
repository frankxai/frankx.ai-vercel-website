import { notFound } from 'next/navigation'
import { getAllGuides, getGuide } from '@/lib/guides'
import { MDXContent } from '@/components/blog/MDXContent'
import Link from 'next/link'
import HeroImage from '@/components/ui/HeroImage'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import LearnHubSection from '@/components/learn/LearnHubSection'
import { portalsForGuide } from '@/lib/learn/related-portals'
import JsonLd, { buildFAQPageData } from '@/components/seo/JsonLd'
import AudienceDecisionMatrix from '@/components/guides/AudienceDecisionMatrix'
import { createMetadata, siteConfig } from '@/lib/seo'
import AgenticObsidianHero from '@/components/guides/AgenticObsidianHero'
import CommunityPlatformGuidePage from '@/components/guides/community-platform/CommunityPlatformGuidePage'
import AstraWorkbench from '@/components/guides/AstraWorkbench'
import { getCommunityPlatforms } from '@/lib/community-platforms'

// Static generation - content is read at build time
export const dynamicParams = false

const SITE_URL = siteConfig.url

function resolveAbsoluteUrl(primary: string | undefined, fallback?: string) {
  for (const candidate of [primary, fallback]) {
    if (!candidate) continue
    try {
      return new URL(candidate, SITE_URL).toString()
    } catch {
      // Ignore malformed frontmatter and continue to the controlled fallback.
    }
  }
  return undefined
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) {
    return createMetadata({
      title: 'Guide Not Found',
      description: 'The requested FrankX implementation guide could not be located.',
      path: `/guides/${slug}`,
      noindex: true,
    })
  }
  const ogImage = resolveAbsoluteUrl(guide.image, siteConfig.ogImage) ?? `${SITE_URL}${siteConfig.ogImage}`
  return createMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    keywords: guide.keywords,
    image: ogImage,
    type: 'article',
    publishedTime: guide.date,
    updatedTime: guide.updated || guide.date,
    authors: [guide.author],
  })
}

export async function generateStaticParams() {
  const guides = getAllGuides()
  return guides.map((g) => ({ slug: g.slug }))
}

function AstraGuide({ source }: { source: string }) {
  const links = [
    ['brief', 'Brief'], ['access', 'Access'], ['effort', 'Effort'],
    ['approval', 'Approval'], ['skills', 'Skills'], ['cost', 'Cost'],
    ['test', 'Test'], ['media', 'Media'], ['handoff', 'Handoff'],
  ]
  const sections = source.trim().split(/^## /m).slice(1)
  if (sections.length !== links.length) throw new Error('Refresh Astra chapter navigation')
  const chapters = sections.map((section, index) => {
    const [id, label] = links[index]
    const [title, ...lines] = section.split('\n')
    const body = lines.join('\n')
    const copy = body.match(/^> (.+)$/m)?.[1] ??
      body.match(/^```(?:markdown|js)\r?\n([\s\S]*?)\r?\n```/m)?.[1]
    return { id, label, title: title.trim(), copy, content: <MDXContent source={body} /> }
  })
  return <AstraWorkbench chapters={chapters} />
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) return notFound()
  const canonicalUrl = `${SITE_URL}/guides/${guide.slug}`
  const schemaImage = resolveAbsoluteUrl(guide.image)
  const articleSchema = {
    headline: guide.title,
    description: guide.description,
    datePublished: guide.date,
    dateModified: guide.updated || guide.date,
    mainEntityOfPage: canonicalUrl,
    url: canonicalUrl,
    author: guide.slug === 'gpt-6-3-astra'
      ? { '@type': 'Organization', name: 'FrankX' }
      : { '@type': 'Person', name: guide.author },
    publisher: { '@type': 'Organization', name: 'FrankX', url: SITE_URL },
    ...(schemaImage ? { image: schemaImage } : {}),
  }
  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      <JsonLd type="Article" data={articleSchema} id={`guide-article-${guide.slug}`} />
      {guide.faqs && guide.faqs.length > 0 ? (
        <JsonLd type="FAQPage" data={buildFAQPageData(guide.faqs)} id={`guide-faq-${guide.slug}`} />
      ) : null}
      {guide.slug === 'community-platform-for-creators' ? (
        <CommunityPlatformGuidePage guide={guide} platforms={getCommunityPlatforms()} />
      ) : (
        <main className="pt-28 pb-20 px-6">
          <div className="max-w-4xl mx-auto">
            <Breadcrumbs
              items={[
                { label: 'Guides', href: '/guides' },
                { label: guide.title, href: `/guides/${guide.slug}` },
              ]}
            />
            <h1 className="text-4xl md:text-5xl font-bold text-white mt-6 mb-4">{guide.title}</h1>
            <div className="text-sm text-slate-400 mb-8 flex flex-wrap items-center gap-3">
              <span>{guide.readingTime}</span>
              <span className="text-slate-600">•</span>
              <span>{new Date(guide.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <span className="text-slate-600">•</span>
              <span>{guide.author}</span>
            </div>
            {guide.slug === 'agentic-obsidian-second-brain' ? (
              <AgenticObsidianHero />
            ) : guide.image ? (
              <HeroImage
                src={guide.image}
                title={guide.title}
                subtitle={guide.description}
                alt={guide.title}
                className="mb-10"
              />
            ) : null}
            {guide.slug === 'gpt-6-3-astra' ? (
              <AstraGuide source={guide.content} />
            ) : (
              <div className="space-y-6 text-base leading-relaxed text-white/75">
                <MDXContent source={guide.content} />
              </div>
            )}
            {guide.decisions && guide.decisions.length > 0 ? (
              <AudienceDecisionMatrix decisions={guide.decisions} />
            ) : null}
            {guide.faqs && guide.faqs.length > 0 ? (
              <section className="mt-16 border-t border-white/[0.08] pt-12" aria-labelledby="guide-faq-heading">
                <h2 id="guide-faq-heading" className="text-3xl font-bold tracking-tight text-white">
                  Frequently asked questions
                </h2>
                <div className="mt-8 space-y-8">
                  {guide.faqs.map((faq) => (
                    <div key={faq.question}>
                      <h3 className="text-xl font-semibold text-white">{faq.question}</h3>
                      <p className="mt-3 text-[17px] leading-8 text-white/75">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
          <LearnHubSection
            relatedPortals={portalsForGuide(guide.slug)}
            variant="compact"
            eyebrow="Keep learning"
            blurb="Curated videos, official docs, and expert channels for the platforms this guide touches."
          />
        </main>
      )}
    </div>
  )
}

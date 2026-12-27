import HomeStudio from '@/components/home/HomeStudio'
import { getPublishedBooks } from '@/app/books/lib/books-registry'
import JsonLd, { FAQPageJsonLd } from '@/components/seo/JsonLd'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'
import { getAllBlogPosts } from '@/lib/blog'
import { createMetadata, siteConfig } from '@/lib/seo'
import { socialLinks } from '@/lib/social-links'

export const metadata = createMetadata({
  title: 'Get extraordinary with AI | Frank Riemer',
  description:
    'Frank Riemer’s Amsterdam studio for AI architecture, Build Your AI Team blueprints, connected ventures, original music and online books.',
  keywords: [
    'Frank Riemer',
    'FrankX',
    'AI Architect',
    'Build Your AI Team',
    'personal AI operating system',
    'AI creator systems',
    'AI music creation',
    'Suno music',
    'agentic workflows',
    'AI architecture',
    'creator tools',
    'Claude Code',
    'multi-agent systems',
    'reference architectures',
    'digital products',
  ],
  path: '/',
})

const siteUrl = siteConfig.url

const websiteSchema = {
  '@id': `${siteUrl}/#website`,
  name: 'FrankX',
  alternateName: ['FrankX.AI', 'Frank Riemer'],
  url: siteUrl,
  description:
    'Frank Riemer’s independent Amsterdam studio for AI architecture, connected systems, books and original music.',
  publisher: {
    '@id': `${siteUrl}/#organization`,
  },
  about: {
    '@id': `${siteUrl}/#frank-riemer`,
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
}
const personSchema = {
  '@id': `${siteUrl}/#frank-riemer`,
  name: 'Frank Riemer',
  jobTitle: 'AI Architect and Creator',
  url: `${siteUrl}/frank-riemer`,
  image: `${siteUrl}/images/home/frank-founder-studio.webp`,
  mainEntityOfPage: {
    '@id': `${siteUrl}/frank-riemer`,
  },
  alumniOf: {
    '@type': 'Organization',
    name: 'Oracle',
  },
  brand: {
    '@id': `${siteUrl}/#organization`,
  },
  sameAs: [socialLinks.linkedin, socialLinks.github, socialLinks.suno, socialLinks.twitter],
  knowsAbout: [
    'AI Architecture',
    'Personal AI Operating Systems',
    'AI Creator Systems',
    'AI Music Creation',
    'Agentic Workflows',
    'Multi-Agent Systems',
    'Creator Education',
    'Creative Technology',
  ],
}

const organizationSchema = {
  '@id': `${siteUrl}/#organization`,
  name: 'FrankX',
  alternateName: 'FrankX.AI',
  url: siteUrl,
  logo: `${siteUrl}/images/brand/logo-full.png`,
  founder: {
    '@id': `${siteUrl}/#frank-riemer`,
  },
  sameAs: [socialLinks.linkedin, socialLinks.github, socialLinks.suno],
  description:
    'Frank Riemer builds AI architecture systems, books, storyboards and original music from Amsterdam.',
}

const homepageFAQs = [
  {
    question: 'What is FrankX?',
    answer:
      "FrankX is Frank Riemer's independent Amsterdam studio for AI architecture, connected systems, books, imagined worlds and original music. It is a personal project and is not affiliated with, endorsed by, or sponsored by Oracle.",
  },
  {
    question: 'Where should I begin?',
    answer:
      'Describe one job to the AI Architect for a free one-page blueprint, explore the nine connected sites in the Ecosystem Atlas, or play Star Show Us to hear the studio music.',
  },
  {
    question: 'How does music fit into FrankX?',
    answer:
      'Frank writes songs and makes records with friends. The music catalog is open to listeners, and the Music Lab offers playable browser instruments alongside production guides.',
  },
  {
    question: 'Can I use the systems and tools?',
    answer:
      'Yes. FrankX includes public guides and open systems you can inspect first, plus paid kits and guided paths such as Build Your AI Team for founders who want a supported rollout. Each offer states its scope on its own page.',
  },
  {
    question: 'Is FrankX an agency or coaching business?',
    answer:
      'FrankX is a founder studio rather than a conventional client agency. Bounded architecture engagements, workshops and private advisory open when the fit is mutual, while the public work stays accessible first.',
  },
  {
    question: 'How are new music and studio updates chosen?',
    answer:
      'A weekly process can prepare candidates, but nothing is featured automatically from a catalog or social feed. Music, copy, links and rights state are reviewed before a homepage update or public send.',
  },
]

export default function Page() {
  const latestPosts = getAllBlogPosts()
    .slice(0, 5)
    .map((post) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      readingTime: post.readingTime,
    }))

  const books = getPublishedBooks()

  return (
    <>
      <HomeStudio
        latestPosts={latestPosts}
        faqs={homepageFAQs}
        books={books}
        featuredTrack={homepageFeaturedRelease}
      />
      <JsonLd type="WebSite" data={websiteSchema} />
      <JsonLd type="Person" data={personSchema} />
      <JsonLd type="Organization" data={organizationSchema} />
      <FAQPageJsonLd faqs={homepageFAQs} id="homepage-faq" />
    </>
  )
}

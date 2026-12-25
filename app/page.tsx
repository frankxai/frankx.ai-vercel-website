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
    "Describe one job and get a one-page system blueprint from Frank Riemer's AI Architect. Plus open-source skills for Claude Code, architecture starters, books and music.",
  keywords: [
    'Frank Riemer',
    'FrankX',
    'AI Architect & Musician',
    'sovereign systems',
    'freer world',
    'mental models',
    'peak performance',
    'modular business templates',
    'AI creator systems',
    'AI music creation',
    'Suno music',
    'agentic workflows',
    'personal AI operating system',
    'AI architecture',
    'creator tools',
    'Claude Code',
    'multi-agent systems',
    'field notes',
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
    'Frank Riemer’s independent studio in Amsterdam, home to original music, books, illustrated worlds and field guides.',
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
  image: `${siteUrl}/images/portraits/frank-presenting-oracle-2025.jpg`,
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
    'Frank Riemer shares original music, books, storyboards and practical field guides from Amsterdam.',
}

const homepageFAQs = [
  {
    question: 'What is FrankX?',
    answer:
      'FrankX is Frank Riemer\'s independent studio in Amsterdam. He builds AI systems, makes music and writes books here, and shares much of it for free. It is a personal project and is not affiliated with, endorsed by, or sponsored by Oracle.',
  },
  {
    question: 'Where should I begin?',
    answer:
      'Describe one job to the AI Architect and keep the blueprint it writes. If you want code, start with the Agentic Creator OS or the AI architecture hub.',
  },
  {
    question: 'What do I get from the AI Architect?',
    answer:
      'A one-page blueprint. It assigns each step to a person, software or an AI agent, defines the first version and the test it has to pass, and names the likeliest failure with a guard against it. You can copy, download or print it. It is free and does not ask for your email.',
  },
  {
    question: 'What happens to what I type into the AI Architect?',
    answer:
      'Your words go to an AI model that writes the answer, and this site does not save them. Leave out passwords and client names. An AI writes the blueprint, so check it before you build on it.',
  },
  {
    question: 'What can I use for free?',
    answer:
      'The Agentic Creator OS is open source. The published book chapters, the guides and the instruments in the Music Lab open in your browser without an account.',
  },
  {
    question: 'How does music fit into FrankX?',
    answer:
      'Frank writes songs and makes records with friends. The music catalog is open to listeners. The production guides are for anyone who wants to try making a track of their own.',
  },
  {
    question: 'Can I work with Frank directly?',
    answer:
      'Yes, on a small number of projects: a review of your AI plans, the design of one system, or ongoing advice. The Founder Stack Map is a private first step that takes about four minutes and needs no account.',
  },
]

export default function Page() {
  const latestPosts = getAllBlogPosts()
    .slice(0, 6)
    .map((post) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      category: post.category,
      readingTime: post.readingTime,
      date: post.date,
    }))

  const books = getPublishedBooks()
    .filter(
      (book): book is typeof book & { coverImage: string } => Boolean(book.coverImage),
    )
    .map((book) => ({
      slug: book.slug,
      title: book.title,
      subtitle: book.subtitle,
      coverImage: book.coverImage,
    }))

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

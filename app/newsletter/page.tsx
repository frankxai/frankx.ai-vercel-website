import { getStreams } from '@/lib/newsletter'
import { getLatestIssue } from '@/lib/newsletter-issues'
import { createMetadata, siteConfig } from '@/lib/seo'
import NewsletterHero from '@/components/newsletter/NewsletterHero'
import StreamShowcase from '@/components/newsletter/StreamShowcase'
import StreamCompare from '@/components/newsletter/StreamCompare'
import NewsletterCTA from '@/components/newsletter/NewsletterCTA'
import WeeklyIssueCallout from '@/components/newsletter/WeeklyIssueCallout'

const faqItems = [
  {
    q: 'What is Frontier Intelligence?',
    a: 'Frontier Intelligence is Frank Riemer\'s weekly Friday publication on frontier AI shifts, sovereign system architectures, creative labs, and runnable agent workflows.',
  },
  {
    q: 'What is inside every Friday issue?',
    a: 'Four structured beats: The Horizon Cut (3–5 AI developments with an architect verdict), The Deep Idea (an original build or creative teardown), The Drop (a runnable skill or prompt pattern), and Live Telemetry.',
  },
  {
    q: 'What is Frontier Lab?',
    a: 'Frontier Lab is the founding pro tier for builders who want weekly runnable agent skills, unfiltered multi-model benchmarks, full Vault access, and monthly async architecture teardowns.',
  },
  {
    q: 'How do preferences and unsubscribing work?',
    a: 'Every email carries a direct link to update your delivery tracks or unsubscribe in one click.',
  },
]

export const metadata = createMetadata({
  title: 'Frontier Intelligence by Frank Riemer | FrankX.AI',
  description:
    'AI, freedom, and imagination for people building what comes next. Every Friday: frontier AI shifts, architecture teardowns, and runnable agent artifacts.',
  path: '/newsletter',
  keywords: [
    'Frontier Intelligence',
    'Frank Riemer newsletter',
    'FrankX newsletter',
    'AI architecture newsletter',
    'sovereign AI systems',
    'agentic workflows',
    'creative AI studio',
  ],
})

const siteUrl = siteConfig.url

export default function NewsletterPage() {
  const streams = getStreams()
  const latestIssue = getLatestIssue()
  const streamItems = streams.map((s, i) => ({
    '@type': 'ListItem' as const,
    position: i + 1,
    item: {
      '@type': 'CreativeWork',
      name: s.name,
      description: s.description,
      url: `${siteUrl}/newsletter#${s.id}`,
    },
  }))
  const jsonLdGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${siteUrl}/newsletter#newsletter`,
        name: 'Frontier Intelligence by Frank Riemer',
        description:
          'AI, freedom, and imagination for people building what comes next. Weekly frontier AI shifts, system architectures, and runnable agent artifacts.',
        url: `${siteUrl}/newsletter`,
        numberOfItems: streams.length,
        hasPart: streamItems.map((item) => item.item),
        publisher: {
          '@type': 'Person',
          '@id': `${siteUrl}/#frank-riemer`,
          name: 'Frank Riemer',
          url: `${siteUrl}/frank-riemer`,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${siteUrl}/newsletter#faq`,
        mainEntity: faqItems.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  }

  return (
    <main className="relative min-h-screen bg-[#0a0a0b] text-[#ededed]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <WeeklyIssueCallout latest={latestIssue} />
      <NewsletterHero streams={streams} />
      <StreamShowcase streams={streams} />
      <StreamCompare streams={streams} />
      <NewsletterCTA />
    </main>
  )
}

import HomePageElite from '@/components/home/HomePageElite'
import { getPublishedBooks } from '@/app/books/lib/books-registry'
import { FAQPageJsonLd } from '@/components/seo/JsonLd'
import { bookReviews } from '@/data/book-reviews'
import { homepageFeaturedRelease } from '@/data/homepage-featured-release'
import { getAllBlogPosts } from '@/lib/blog'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Frank Riemer, AI Architect',
  description:
    "Frank Riemer is an AI Architect in Amsterdam. The same studio publishes music, books, and field guides for people making things with AI.",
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

const homepageFAQs = [
  {
    question: 'What is FrankX?',
    answer:
      'FrankX is Frank Riemer\'s independent Amsterdam studio for music, books, imagined worlds and practical experiments with AI. It is a personal project and is not affiliated with, endorsed by, or sponsored by Oracle.',
  },
  {
    question: 'Where should I begin?',
    answer:
      'Play Star Show Us to hear the music. Open the Mini Me storyboard to see how a character travels from one frame to the next. The architecture guides are a good place to begin a technical project.',
  },
  {
    question: 'How does music fit into FrankX?',
    answer:
      'Frank writes songs and makes records with friends. The music catalog is open to listeners. The production guides are for anyone who wants to try making a track of their own.',
  },
  {
    question: 'Can I use the systems and tools?',
    answer:
      'Yes. FrankX includes public guides and open systems you can inspect first, plus paid packs and guided paths for people who want a more complete or supported route. Each offer should state its scope before asking for a purchase.',
  },
  {
    question: 'Is FrankX an agency or coaching business?',
    answer:
      'FrankX is a founder studio rather than a conventional client agency. Some bounded architecture work, programs, or private access may open when the fit is mutual, but the public work and usefulness come first.',
  },
  {
    question: 'How are new music and studio updates chosen?',
    answer:
      'A weekly process can prepare candidates, but nothing is featured automatically from a catalog or social feed. Music, copy, links, and rights state are reviewed before a homepage update or public send.',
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
    .slice(0, 6)
    .map((book) => ({
      slug: book.slug,
      title: book.title,
      subtitle: book.subtitle,
      coverImage: book.coverImage,
    }))

  const libraryBooks = bookReviews
    .filter((review) => (review.quotes?.length ?? 0) > 0 && (review.chapters?.length ?? 0) > 0)
    .sort((a, b) => (b.quotes?.length ?? 0) - (a.quotes?.length ?? 0))
    .slice(0, 5)
    .map((review) => ({
      slug: review.slug,
      title: review.title,
      author: review.author,
      coverImage: review.coverImage,
      quoteCount: review.quotes?.length ?? 0,
      chapterCount: review.chapters?.length ?? 0,
    }))

  return (
    <>
      <HomePageElite
        latestPosts={latestPosts}
        faqs={homepageFAQs}
        books={books}
        libraryBooks={libraryBooks}
        featuredTrack={homepageFeaturedRelease}
      />
      <FAQPageJsonLd faqs={homepageFAQs} id="homepage-faq" />
    </>
  )
}

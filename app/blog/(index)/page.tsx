import { getAllBlogPostSummaries } from '@/lib/blog'
import { createMetadata } from '@/lib/seo'
import BlogPageClient from '../BlogPageClient'

export const metadata = createMetadata({
  title: 'AI architecture, creative work and studio notes',
  description:
    "Frank Riemer writes about building AI teams, designing workflows and making music. Explore the decisions behind each project and try the exercises.",
  keywords: [
    'ai blog',
    'frankx blog',
    'intelligence systems',
    'ai music',
    'suno ai',
    'enterprise ai',
    'oracle ai',
    'ai architecture',
  ],
  path: '/blog',
})

export default function BlogPage() {
  const allPosts = getAllBlogPostSummaries()
  const categories = Array.from(new Set(allPosts.map((post) => post.category))).sort()
  const tags = Array.from(new Set(allPosts.flatMap((post) => (post.tags || []).map((tag) => tag.trim())))).sort()

  // The catalogue is already available here. Streaming it behind a loading
  // screen would require a script before the first article could be read.
  return <BlogPageClient posts={allPosts} categories={categories} tags={tags} />
}

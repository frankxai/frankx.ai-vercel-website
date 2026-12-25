import { Suspense } from 'react'
import { getAllBlogPostSummaries, type BlogPostSummary } from '@/lib/blog'
import { buildBlogIndex } from '@/lib/blog-index'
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

// React reveals streamed content with a script. Keep the same reading list
// available to people who have disabled scripting.
function BlogSkeleton({ posts }: { posts: BlogPostSummary[] }) {
  const { visiblePosts } = buildBlogIndex(posts, null)

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      <div className="max-w-6xl mx-auto px-6 pt-32 pb-20">
        <noscript>
          <nav aria-label="All articles" className="mx-auto max-w-3xl text-white">
            <h2 className="mb-6 text-3xl font-bold">Studio notes</h2>
            <ul className="divide-y divide-white/15 [&_a]:block [&_a]:break-words [&_a]:py-3 [&_a]:underline [&_a]:underline-offset-4 [&_a:focus-visible]:outline-emerald-300">
              {visiblePosts.map(post => (
                <li key={post.slug}>
                  <a href={`/blog/${post.slug}`}>{post.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </noscript>
        <div aria-hidden="true" className="max-w-4xl motion-safe:animate-pulse [@media(scripting:none)]:hidden">
          <div className="h-4 w-32 bg-white/10 rounded mb-8" />
          <div className="h-14 w-3/4 bg-white/10 rounded mb-4" />
          <div className="h-14 w-1/2 bg-white/10 rounded mb-6" />
          <div className="h-6 w-2/3 bg-white/5 rounded" />
        </div>
      </div>
    </div>
  )
}

export default function BlogPage() {
  const allPosts = getAllBlogPostSummaries()
  const categories = Array.from(new Set(allPosts.map((post) => post.category))).sort()
  const tags = Array.from(new Set(allPosts.flatMap((post) => (post.tags || []).map((tag) => tag.trim())))).sort()

  return (
    <>
      <Suspense fallback={<BlogSkeleton posts={allPosts} />}>
        <BlogPageClient
          posts={allPosts}
          categories={categories}
          tags={tags}
        />
      </Suspense>
    </>
  )
}

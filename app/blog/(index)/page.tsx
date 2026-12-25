import { Suspense } from 'react'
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

// Loading skeleton for Suspense fallback
function BlogSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      <div className="max-w-6xl mx-auto px-6 pt-32 pb-20">
        <div className="max-w-4xl motion-safe:animate-pulse">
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
      <Suspense fallback={<BlogSkeleton />}>
        <BlogPageClient
          posts={allPosts}
          categories={categories}
          tags={tags}
        />
      </Suspense>
    </>
  )
}

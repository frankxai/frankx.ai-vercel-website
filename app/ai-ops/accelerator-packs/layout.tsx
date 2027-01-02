import { createMetadata } from '@/lib/seo'

// Archived vendor note from February 2026. It is no longer linked from /ai-ops and is kept
// out of search until Frank decides whether the route is redirected or removed.
export const metadata = createMetadata({
  title: 'GenAI accelerator packs, archived February 2026',
  description:
    'An archived February 2026 note on vendor GenAI accelerator packs. Kept for reference and no longer maintained.',
  path: '/ai-ops/accelerator-packs',
  noindex: true,
  robotsFollow: true,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

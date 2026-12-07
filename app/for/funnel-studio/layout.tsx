import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'Funnel, Visual Versioning & Preview Studio | FrankX',
  description:
    'Interactive QA workbench for FrankX split tests, Meta/Google/ChatGPT campaign message match, immutable Cloudflare R2 visual manifests, and Workers preview economics.',
  keywords: [
    'visual pipeline version control',
    'cloudflare r2 dam',
    'cloudflare workers previews',
    'dynamic funnel split testing',
    'ai ad message match',
  ],
  path: '/for/funnel-studio',
})

export default function FunnelStudioLayout({ children }: { children: React.ReactNode }) {
  return children
}

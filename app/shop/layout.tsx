import { siteConfig, defaultTwitterImages, defaultOpenGraphImages } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop — Kits, Books & Systems',
  description:
    'Working kits, open books, and systems built by an AI Architect across six tracks: students, researchers, AI architects, worldbuilders, founders, and creators.',
  keywords: [
    'AI templates',
    'Claude Code skills',
    'multi-agent ops',
    'worldbuilding kit',
    'self-hosted AI stack',
    'FrankX books',
    'digital products',
    'FrankX shop',
  ],
  openGraph: {
    images: defaultOpenGraphImages,
    title: 'Shop — Kits, Books & Systems | FrankX',
    description:
      'Working kits, free-to-read books, and templates built by an AI Architect.',
    url: `${siteConfig.url}/shop`,
    type: 'website',
  },
  twitter: {
    images: defaultTwitterImages,
    card: 'summary_large_image',
    title: 'FrankX Shop — Kits, Books & Systems',
    description:
      'Working kits, open books, and templates across six builder tracks.',
  },
  alternates: {
    canonical: './',
  },
}

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

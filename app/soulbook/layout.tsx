import { siteConfig } from '@/lib/seo'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import SoulbookNavigation from '@/components/soulbook/SoulbookNavigation'

const soulbookHero = `${siteConfig.url}/images/soulbook/hero-soulbook.png`

export const metadata: Metadata = {
  title: 'Soulbook | Transform Your Life Through the 7 Pillars',
  description: 'A transformative journey through 7 pillars of conscious living. Discover who you truly are and create the life you were born to live with the Soulbook framework.',
  openGraph: {
    title: 'Soulbook | Transform Your Life Through the 7 Pillars',
    description: 'A transformative journey through 7 pillars of conscious living. Discover who you truly are and create the life you were born to live.',
    images: [
      {
        url: soulbookHero,
        width: 1584,
        height: 672,
        alt: 'Soulbook - Transform Your Life',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [soulbookHero],
  },
}

export default function SoulbookLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <>
      <SoulbookNavigation />
      {children}
    </>
  )
}
import type { Metadata } from 'next'
import { cormorant, loraBody as lora, dancingScript } from '@/app/fonts'
import './valentines.css'

export const metadata: Metadata = {
  title: "In Praise of Love — Poems & Passages for Today",
  description: "A curated collection of love poetry, literary passages, and meditations from Rumi, Neruda, Shakespeare, Rilke, and more. For anyone, on any day.",
  alternates: {
    canonical: './',
    languages: {
      en: '/valentines-day',
      de: '/de/valentines-day',
    },
  },
  openGraph: {
    title: "In Praise of Love — Poems & Passages for Today",
    description: "Poetry, literature, and meditations about love in all its forms. Share it with someone.",
    images: ["/images/valentines/og-valentines-2026.png"],
  },
  twitter: {
    card: 'summary_large_image',
    title: "In Praise of Love — Poems & Passages for Today",
    description: "Poetry, literature, and meditations about love in all its forms. Share it with someone.",
  },
}

export default function ValentinesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className={`${cormorant.variable} ${lora.variable} ${dancingScript.variable} valentine-scroll`}
      style={{ scrollBehavior: 'smooth' }}
    >
      {children}
    </div>
  )
}

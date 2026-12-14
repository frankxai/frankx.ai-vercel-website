import type { CSSProperties } from 'react'
import { garamondLatin, garamondLatinExt, loraLatin, loraLatinExt } from '@/app/fonts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Hoffnung — Ein Licht in der Dunkelheit',
  description:
    'Poesie, Musik, Meditation und symbolische Klangräume — eine künstlerische Erfahrung über Hoffnung, Trauer und Verbundenheit.',
  openGraph: {
    title: 'Hoffnung — Ein Licht in der Dunkelheit',
    description:
      'Poesie, Musik, Meditation und symbolische Klangräume. Eine künstlerische Erfahrung der Hoffnung.',
    images: ['/images/books/hoffnung-cover.png'],
  },
}

export default function HoffnungLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className={`${garamondLatin.variable} ${garamondLatinExt.variable} ${loraLatin.variable} ${loraLatinExt.variable}`}
      style={{
        '--font-garamond': `${garamondLatin.style.fontFamily}, ${garamondLatinExt.style.fontFamily}`,
        '--font-lora': `${loraLatin.style.fontFamily}, ${loraLatinExt.style.fontFamily}`,
      } as CSSProperties}
    >
      {children}
    </div>
  )
}

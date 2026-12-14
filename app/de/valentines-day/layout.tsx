import type { Metadata } from 'next'
import { cormorant, loraBody as lora, dancingScript } from '@/app/fonts'
import '../../valentines-day/valentines.css'

export const metadata: Metadata = {
  title: 'Lob der Liebe — Gedichte & Meditationen',
  description:
    'Eine kuratierte Sammlung von Liebesgedichten, literarischen Passagen und Meditationen von Rilke, Goethe, Hesse, Bachmann, Celan und mehr.',
  alternates: {
    canonical: './',
    languages: {
      en: '/valentines-day',
      de: '/de/valentines-day',
    },
  },
  openGraph: {
    title: 'Lob der Liebe — Gedichte & Meditationen',
    description:
      'Liebeslyrik, Literatur und Meditationen. Teile es mit jemandem.',
    locale: 'de_DE',
    images: ['/images/valentines/og-valentines-2026.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lob der Liebe — Gedichte & Meditationen',
    description:
      'Liebeslyrik, Literatur und Meditationen. Teile es mit jemandem.',
  },
}

export default function DeValentinesLayout({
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

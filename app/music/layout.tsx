import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'Music by FrankX, made with AI tools',
  description: 'Original songs from Amsterdam, written and produced with AI tools such as Suno. Listen to the tracks and albums.',
  path: '/music',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

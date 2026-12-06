import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'The builders, a gallery collection',
  description: 'Six people at work: an architect, a composer, a gamer, a carpenter, a creator and a navigator. Each image with the prompt that made it.',
  path: '/gallery/builders',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

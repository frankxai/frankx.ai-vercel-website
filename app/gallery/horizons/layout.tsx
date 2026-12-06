import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Horizons, a gallery collection',
  description: 'Six places at first light: a lava coast studio, a canal houseboat, a cliff terrace, a stone village workshop, a coast road and a mountain observatory. Each image with its prompt.',
  path: '/gallery/horizons',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

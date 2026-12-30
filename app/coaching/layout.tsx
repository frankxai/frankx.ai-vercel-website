import { PRIVATE_SESSION } from '@/data/private-session'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'Private AI strategy session with Frank Riemer, €300',
  description: `${PRIVATE_SESSION.summary} ${PRIVATE_SESSION.price}.`,
  path: PRIVATE_SESSION.path,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'Free AI tools, open-source code and books',
  description: 'Clone Agentic Creator OS, work through a guide and a workbook, and read Frank Riemer’s books online. All free and open today, with planned kits listed separately.',
  path: '/products',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

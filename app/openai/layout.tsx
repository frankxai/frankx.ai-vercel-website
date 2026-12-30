import type { Metadata } from 'next'
import './openai.css'

const title = 'Frank Riemer: AI Architect and founder'
const description = 'Enterprise experience, open-source engineering work and three AI reference architectures you can inspect.'

// For people who receive the link. It stays out of search results and the sitemap.
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: { title, description, type: 'website', url: './', siteName: 'Frank Riemer' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function OpenAIPortfolioLayout({ children }: { children: React.ReactNode }) {
  return <main className="oa">{children}</main>
}

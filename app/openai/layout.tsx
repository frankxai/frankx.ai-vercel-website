import type { Metadata } from 'next'
import Link from 'next/link'
import { PrintButton, SiteTabs } from './_components/Controls'
import './openai.css'

const title = 'Frank Riemer: Applied AI architecture for large enterprises'
const description = 'Reference designs, a 90-day account plan and engineering work for an Applied AI Architect role in Amsterdam.'

// For people who receive the link. It stays out of search results and the sitemap.
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: { title, description, type: 'website', url: './', siteName: 'Frank Riemer' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function OpenAIPortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="oa">
      <header className="oa-top">
        <div className="oa-wrap">
          <Link href="/openai" className="oa-id">
            Frank Riemer
            <span>Applied AI architecture, Amsterdam</span>
          </Link>
          <SiteTabs />
          <div className="oa-top-actions">
            <PrintButton />
            <a className="oa-cta" href="mailto:frank@starlightintelligence.ai">Email Frank</a>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="oa-foot">
        <div className="oa-wrap">
          <div>
            <h2>Choose any decision here and ask me to defend it</h2>
            <div className="oa-actions">
              <a className="oa-cta" href="mailto:frank@starlightintelligence.ai">frank@starlightintelligence.ai</a>
              <a href="https://www.linkedin.com/in/frank-x-riemer/">LinkedIn</a>
              <a href="https://github.com/frankxai">GitHub</a>
            </div>
          </div>
          <p className="oa-small">
            Personal application site by Frank Riemer. Not affiliated with or endorsed by OpenAI or Oracle. The designs are
            references for discussion and do not describe a customer. Product details follow OpenAI documentation read on
            29 December 2026. Product names and marks belong to their owners.
          </p>
        </div>
      </footer>
    </div>
  )
}

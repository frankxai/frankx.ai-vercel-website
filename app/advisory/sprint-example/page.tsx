import '@/components/resource-studio/studio.css'
import '@/components/twenty-cases/twenty-cases.css'

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { SprintReport } from '@/components/twenty-cases/SprintReport'
import { ORDER } from '@/lib/twenty-cases/sprint'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

const PATH = '/advisory/sprint-example'

export function generateMetadata(): Metadata {
  if (!sessionOffersOpen()) return { title: 'Page not found', description: null, robots: { index: false } }
  return createMetadata({
    title: 'A finished Decision Sprint, start to end',
    description: 'One invented company, 20 real-looking cases, two AI options and a written answer. Read the whole report before you ask for your own.',
    path: PATH,
  })
}

export default function SprintExamplePage() {
  if (!sessionOffersOpen()) notFound()
  return (
    <FrankxStudio page={{ href: PATH }} studioOpen={studioOpen()} offersOpen>
      <div className="rs tc">
        <header className="tc-head">
          <h1>Read a finished Decision Sprint</h1>
          <p>I run your last 20 cases through the options you are choosing between. This is the report you get. The company is invented and every figure follows from its 20 results.</p>
        </header>
        <SprintReport />
        <section className="sr-order" aria-label="Get one for your own decision">
          <div>
            <h2>What I need from you</h2>
            <ul>
              {ORDER.need.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <Link href="/advisory#request" className="rs-button">
              Describe your decision
            </Link>
            {studioOpen() && (
              <p className="sr-self">
                To score one tool yourself, use the free{' '}
                <Link href="/resources/twenty-cases" className="rs-text-link">
                  20-case test
                </Link>
                .
              </p>
            )}
          </div>
          <div>
            <h2>Ten working days</h2>
            <ol>
              {ORDER.days.map(([when, what]) => (
                <li key={when}>
                  <strong>{when}</strong> {what}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </FrankxStudio>
  )
}

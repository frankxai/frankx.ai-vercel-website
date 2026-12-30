import '@/components/resource-studio/studio.css'
import '@/components/twenty-cases/twenty-cases.css'

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { FrankxStudio } from '@/components/resource-studio/FrankxStudio'
import { SprintReport } from '@/components/twenty-cases/SprintReport'
import { SPRINT, SPRINT_DAYS, sprintOpen, sprintPrice } from '@/lib/sessions/sprint'
import { NEED } from '@/lib/twenty-cases/sprint'
import { studioOpen } from '@/lib/resource-studio/release'
import { createMetadata } from '@/lib/seo'
import { sessionOffersOpen } from '@/lib/sessions/offers'

/** The example belongs to the sprint: it opens when both the paid pages and the sprint are open. */
const open = () => sessionOffersOpen() && sprintOpen()

const PATH = '/advisory/sprint-example'

export function generateMetadata(): Metadata {
  if (!open()) return { title: 'Page not found', description: null, robots: { index: false } }
  return createMetadata({
    title: 'A finished decision sprint, start to end',
    description: 'An invented shop, its last 20 support emails, two AI options and one written answer. Read the whole report before you ask for your own.',
    path: PATH,
  })
}

export default function SprintExamplePage() {
  if (!open()) notFound()
  return (
    <FrankxStudio page={{ href: PATH }} studioOpen={studioOpen()} offersOpen sprintOpen>
      <div className="rs tc">
        <header className="tc-head">
          <h1>Read a finished decision sprint</h1>
          <p>I run your last 20 cases through the options on your desk and answer in writing. This is the report you get. The shop is invented, and every figure follows from its 20 results.</p>
        </header>
        <SprintReport />
        <section className="sr-order" aria-label="Get one for your own decision">
          <div>
            <h2>What I need from you</h2>
            <ul>
              {NEED.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="sr-price">
              <strong>{sprintPrice()}</strong> {SPRINT.priceNote}, for companies. A strategy session on the same decision comes off the price.
            </p>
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
            <h2>{SPRINT.workingDays} working days</h2>
            <ol>
              {SPRINT_DAYS.map((d) => (
                <li key={d.days}>
                  <strong>{d.days}</strong>
                  <span>{d.body}</span>
                </li>
              ))}
            </ol>
            <p className="rs-note">The clock starts when your cases arrive.</p>
          </div>
        </section>
      </div>
    </FrankxStudio>
  )
}

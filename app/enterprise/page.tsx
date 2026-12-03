import Link from 'next/link'
import { ArrowDownRight, ArrowRight, ChevronDown } from 'lucide-react'

import JsonLd from '@/components/seo/JsonLd'
import { createMetadata, siteConfig } from '@/lib/seo'
import styles from './enterprise.module.css'

const title = 'Enterprise AI architecture'
const description =
  'Decide what an AI workflow can do on its own, inspect the architecture behind that decision, and compare engagements with Frank Riemer’s studio.'

export const metadata = createMetadata({ title, description, path: '/enterprise' })

const engagements = [
  {
    question: 'Which pilot deserves another month?',
    name: 'AI Architecture Assessment',
    outcome: 'A current-state review and a prioritized roadmap for the team deciding where to invest.',
  },
  {
    question: 'How would we build this workflow?',
    name: 'Architecture Sprint',
    outcome: 'A solution design, technology choices, a cost model and an implementation plan for one use case.',
  },
  {
    question: 'Who will run the next ten projects?',
    name: 'AI Practice Builder',
    outcome: 'A governance framework, reusable patterns and training for the people who will own the practice.',
  },
]

export default function EnterprisePage() {
  return (
    <main className={styles.page}>
      <JsonLd
        id="enterprise-architecture-page"
        type="WebPage"
        data={{
          name: title,
          description,
          url: `${siteConfig.url}/enterprise`,
          isPartOf: { '@id': `${siteConfig.url}/#website` },
          about: { '@type': 'Thing', name: 'Enterprise AI architecture' },
        }}
      />
      <section className={styles.opening} aria-labelledby="enterprise-heading">
        <div>
          <p className={styles.kicker}>Enterprise AI architecture</p>
          <h1 id="enterprise-heading">What can your AI pilot do on its own?</h1>
          <p className={styles.lede}>
            Before a pilot reaches customers, someone has to decide which actions it may take
            and who can stop it. My architecture field guide shows how I draw that line.
            The studio works through it with your team.
          </p>
          <Link className={styles.primary} href="/work-with-me">
            Compare Studio engagements <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <figure className={styles.sheet}>
          <figcaption>Worked example <span>Support desk</span></figcaption>
          <blockquote>“I was charged twice. Can you refund the second payment?”</blockquote>
          <dl className={styles.boundary}>
            <div><dt>Assistant</dt><dd>Find the billing policy and draft a reply.</dd></div>
            <div><dt>Billing owner</dt><dd>Verify the charge and authorize the refund.</dd></div>
          </dl>
          <details>
            <summary>When the records disagree <ChevronDown size={16} aria-hidden="true" /></summary>
            <p>Hold the payment. Show the billing owner the two entries and record the decision before a reply goes out.</p>
          </details>
        </figure>
      </section>

      <section className={styles.section} aria-labelledby="engagement-heading">
        <div className={styles.intro}>
          <h2 id="engagement-heading">What does your team need to decide?</h2>
          <p>Choose the question closest to the one on your desk. The Studio lists the starting price and duration for each engagement.</p>
        </div>
        <dl className={styles.engagements}>
          {engagements.map(({ question, name, outcome }) => (
            <div key={name}>
              <dt>{question}</dt>
              <dd><strong>{name}</strong><p>{outcome}</p></dd>
            </div>
          ))}
        </dl>
        <Link className={styles.textLink} href="/work-with-me#contact">
          Discuss a workflow with Frank <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section className={styles.section} aria-labelledby="guide-heading">
        <div className={styles.intro}>
          <h2 id="guide-heading">Take the field guide into your next review.</h2>
          <p>Start with one action your pilot can take. Trace it from the incoming request to the point a person could still intervene.</p>
        </div>
        <nav className={styles.reading} aria-label="Architecture field guide and workshop">
          <Link href="/ai-architecture#reference-stack">Map the seven planes of a system <ArrowDownRight size={18} aria-hidden="true" /></Link>
          <Link href="/ai-architecture#failure-modes">Trace a symptom back to its cause <ArrowDownRight size={18} aria-hidden="true" /></Link>
          <Link href="/workshops/personal-ai-coe">Build your own AI practice in the personal workshop <ArrowDownRight size={18} aria-hidden="true" /></Link>
        </nav>
      </section>
    </main>
  )
}

import Link from 'next/link'

import { brief, CASES, euro, toHash, type Answers } from '@/lib/decide/decision'
import { WORK } from '@/lib/decide/config'
import { CLAIMS } from '@/lib/resource-studio/experience'
import { CanalLights, lit } from './CanalLights'

/** The invented parts company that every tool on this site uses. */
const EXAMPLE: Answers = { work: 'quotes', ...WORK[1].start, running: 0, harm: 'money', check: 8 }

/** Under the opening: what you will get, how it is worked out and who asks. Rendered on the server, so search and AI tools read it too. */
export function Under() {
  const b = brief(EXAMPLE)
  const { tasks, minutes, hourly } = EXAMPLE
  const left = CLAIMS.find((c) => c.id === 'ai-coe')!.period.split(' to ')[1]
  return (
    <div className="dc-under">
      <section className="dc-lights" aria-labelledby="example-title">
        <div className="dc-lights-text">
          <h2 id="example-title">You get an answer you can act on</h2>
          <p>
            An invented company writes {tasks} quotes a month. A developer offers an AI assistant for {euro(EXAMPLE.price!)}. The answer: “{b.headline}” It has to get {b.need} of {CASES} quotes right, and{' '}
            {euro(b.most)} is the most it should cost if it gets {b.expected} right.
          </p>
          <p>Below that come three first steps, the questions for the developer and the moment to stop.</p>
          {/* A full page load, so the brief opens from the numbers in the link. */}
          <a className="dc-link" href={`/decide${toHash(EXAMPLE)}`}>
            Open this example
          </a>
        </div>
        <CanalLights panes={lit(b.need ?? 0)} label={`${b.need} of ${CASES} windows lit: the results that have to be right`} />
      </section>

      <section className="dc-plan" aria-labelledby="sum-title">
        <div>
          <h2 id="sum-title">How the number is worked out</h2>
          <ol>
            <li>
              What the work costs today: {tasks} × {minutes} minutes × {euro(hourly)} an hour is {euro(b.value)} a month.
            </li>
            <li>A person still checks every result. That time comes off what the AI saves.</li>
            <li>What is left has to earn the price back within two years. That gives the number of results that must be right.</li>
          </ol>
          <p className="dc-help">No AI model is involved, and your numbers stay in your browser unless you send them to me.</p>
        </div>
        <div>
          <h2>Who is asking</h2>
          <div className="dc-who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/resource-studio/frank-byline-2025.webp" width={168} height={168} alt="" loading="lazy" />
            <p>
              I am Frank Riemer. Until {left} I was an AI Architect in Oracle®’s AI Center of Excellence for Europe, the Middle East and Africa. Today I work independently in Amsterdam.
            </p>
          </div>
          <p className="dc-help">
            <Link href="/advisory/experience">Check my experience, with sources</Link>. Not affiliated with or endorsed by Oracle.
          </p>
        </div>
      </section>
    </div>
  )
}

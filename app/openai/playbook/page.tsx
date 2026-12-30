import type { Metadata } from 'next'
import Link from 'next/link'
import { PhasePlan, TriageTool } from '../_components/Controls'

export const metadata: Metadata = { title: { absolute: 'The first 90 days | Frank Riemer' } }

const MEETINGS = [
  ['Every week', 'Working session with the delivery team', 'Test results, blockers and one decision'],
  ['Every two weeks', 'Account Director and I', 'Risks, people we have not met, next use case'],
  ['Every month', 'Business sponsor', 'Result against the baseline, and what we stopped'],
  ['Every quarter', 'Executive and security leaders', 'Value, open risks and the plan for the next quarter'],
]

export default function PlaybookPage() {
  return (
    <>
      <section className="oa-section oa-sub">
        <div className="oa-wrap">
          <p className="oa-back-link"><Link href="/openai">Frank Riemer, portfolio</Link></p>
          <h1>The first 90 days in an account</h1>
          <p className="oa-lead">The Account Director owns the commercial strategy. I own the technical plan and stay responsible for the result, also when specialists and partners do the implementation.</p>
          <PhasePlan />
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Sort a use case before anyone builds it</h2>
          <p className="oa-lead">Four answers are enough to choose a starting point and to see which questions security will ask.</p>
          <TriageTool />
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>How the account stays on course</h2>
          <table className="oa-table">
            <thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What we settle</th></tr></thead>
            <tbody>{MEETINGS.map(([when, who, what]) => <tr key={when}><th scope="row">{when}</th><td data-label="Who">{who}</td><td data-label="Topic">{what}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  )
}

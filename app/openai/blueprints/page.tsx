import type { Metadata } from 'next'
import Link from 'next/link'
import { BlueprintExplorer } from '../_components/BlueprintExplorer'
import { CopyCode, PrintButton } from '../_components/Controls'
import { RUNTIMES } from '../_data/blueprints'
import { TRIAGE_SNIPPET } from '../_data/snippet'

export const metadata: Metadata = { title: { absolute: 'Enterprise AI blueprints | Frank Riemer' } }

const LIMITS = [
  { title: 'Zero retention removes some features', text: 'Files, vector stores, conversations and the Agents API are not eligible. The customer keeps documents, search and history, and the application runs its own loop.', href: 'https://developers.openai.com/api/docs/guides/your-data', source: 'Data controls' },
  { title: 'The region is a week-one decision', text: 'A project keeps the region it was created with. European API traffic uses the eu address, and phone calls use the European SIP address.', href: 'https://developers.openai.com/api/docs/guides/data-residency', source: 'Data residency' },
  { title: 'Voice sessions need their own traces', text: 'Built-in Realtime tracing is not covered by EU residency. The call service writes the trace and removes personal data first.', href: 'https://developers.openai.com/api/docs/guides/realtime-sip', source: 'Telephony' },
  { title: 'Codex cannot run in a true air gap', text: 'The harness runs on the customer\'s machines, and the model runs at OpenAI. I design for a closed network with one approved route and say so in the first security meeting.', href: 'https://learn.chatgpt.com/docs/codex-sdk', source: 'Codex SDK' },
]

export default function BlueprintsPage() {
  return (
    <>
      <section className="oa-section oa-sub">
        <div className="oa-wrap">
          <p className="oa-back-link"><Link href="/openai">Frank Riemer, portfolio</Link></p>
          <h1>Enterprise blueprints</h1>
          <p className="oa-lead">Reference designs for a telecom operator, a digital company, and a bank or high-tech manufacturer. Use the arrow keys to move through a design. The printed version shows the industry and part you selected.</p>
          <div className="oa-actions"><PrintButton label="Print this design or save it as PDF" /></div>
          <BlueprintExplorer />
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Which OpenAI product fits which kind of work</h2>
          <table className="oa-table">
            <thead><tr><th scope="col">Product</th><th scope="col">Good for</th><th scope="col">Who runs the loop</th><th scope="col">Where state lives</th><th scope="col">What to watch</th></tr></thead>
            <tbody>
              {RUNTIMES.map(item => (
                <tr key={item.name}>
                  <th scope="row">{item.name}</th>
                  <td data-label="Good for">{item.use}</td><td data-label="Loop">{item.loop}</td>
                  <td data-label="State">{item.state}</td><td data-label="Watch">{item.watch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Platform limits that changed these designs</h2>
          <div className="oa-rows">
            {LIMITS.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.text} <a href={item.href}>{item.source}</a></p></div>)}
          </div>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>The network incident step in code</h2>
          <p className="oa-lead">The model returns a fixed format and may say that the cause is unknown. Ordinary code removes any proposal without evidence.</p>
          <CopyCode code={TRIAGE_SNIPPET} name="incident-triage.ts" />
        </div>
      </section>
    </>
  )
}

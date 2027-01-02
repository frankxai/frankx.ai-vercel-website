import Link from 'next/link'

import { AgentStudio } from '@/components/agent-studio/AgentStudio'
import { listScenarios } from '@/lib/agent-studio/sample-run'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Agent studio: an AG-UI run with a human approval gate',
  description:
    'Watch a scripted agent run as AG-UI events: steps, tool calls, and an approval request before an email is sent or money moves. No model is called.',
  path: '/agent-studio',
  keywords: ['ag-ui', 'agent ui', 'human in the loop approval', 'agent tool approval', 'agent teams', 'ai architecture'],
})

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'
const textLink = `text-emerald-300 underline decoration-emerald-300/40 underline-offset-4 hover:decoration-emerald-300 ${focusRing} rounded-sm`

const RULES = [
  {
    title: 'Reading runs without asking',
    body: 'A tool that only searches or fetches has nothing to approve. The first sample finishes on its own.',
  },
  {
    title: 'Sending stops for a person',
    body: 'An email, a post or a webhook leaves the account, so the run pauses every time. There is no standing permission to switch on.',
  },
  {
    title: 'Money is staged, never executed',
    body: 'For a charge or a refund the agent prepares the request and the account owner carries it out elsewhere.',
  },
  {
    title: 'One approval, one action',
    body: 'An approval is tied to the run, the tool call and a hash of the exact arguments. Its nonce works once. Change an argument and it no longer applies.',
  },
] as const

export default function AgentStudioPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-emerald-300">Agent studio</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Watch an agent stop and ask before it acts
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">
          Pick a job and run it. You see the agent&rsquo;s steps and tool calls arrive as AG-UI events, the approval
          request that appears before anything leaves an account, and a way to send a correction back. Every run on
          this page is a scripted sample: no model is called, no tool is executed and nothing is stored.
        </p>
      </header>

      <div className="mt-10">
        <AgentStudio scenarios={listScenarios()} />
      </div>

      <section aria-labelledby="rules" className="mt-20">
        <h2 id="rules" className="text-2xl font-semibold tracking-tight text-white">The rules the gate follows</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {RULES.map((rule) => (
            <div key={rule.title} className="border-l border-emerald-400/50 pl-4">
              <dt className="text-base font-semibold text-white">{rule.title}</dt>
              <dd className="mt-1 text-base leading-relaxed text-slate-300">{rule.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="status" className="mt-20 max-w-3xl">
        <h2 id="status" className="text-2xl font-semibold tracking-tight text-white">What is real today</h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-slate-300">
          <li>The event stream is real: <code className="font-mono text-sm text-slate-100">POST /api/agent/agui</code> returns AG-UI events over server-sent events.</li>
          <li>The runs are scripted. Live runs are switched off, and stay off until a spending cap and an adapter that enforces it both exist.</li>
          <li>Corrections are checked and then discarded. The response says <code className="font-mono text-sm text-slate-100">persisted: false</code> until a store is connected.</li>
          <li>No account is connected, so the approving button is disabled.</li>
        </ul>
        <p className="mt-8 text-base leading-relaxed text-slate-300">
          To give your own agent read access to this site, use the <Link href="/mcp" className={textLink}>MCP quick connect</Link>.
          For the designs behind approval gates and agent teams, see <Link href="/ai-architecture" className={textLink}>AI architecture</Link>.
        </p>
      </section>
    </main>
  )
}

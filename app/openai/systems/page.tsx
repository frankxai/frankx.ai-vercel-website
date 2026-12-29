import type { Metadata } from 'next'
import { CopyCode } from '../_components/Controls'
import { TRIAGE_SNIPPET } from '../_data/snippet'

export const metadata: Metadata = { title: { absolute: 'Systems and open source | Frank Riemer' } }

const LOOP = [
  ['Claim', 'An agent reserves the files it wants to change. A second agent that asks for the same files is refused.'],
  ['Isolate', 'Each task has its own branch and Git worktree, so parallel agents never share a folder.'],
  ['Build', 'Codex or another coding agent works from a written goal with a clear finish.'],
  ['Check', 'Types, lint, tests, secret scan and a full build run outside the agent.'],
  ['Review', 'A model from a different provider reviews the exact commit. A new commit cancels the approval.'],
  ['Release', 'I decide on anything public, paid or hard to undo.'],
]

export default function SystemsPage() {
  return (
    <>
      <section className="oa-section">
        <div className="oa-wrap">
          <h1>Systems I build and use</h1>
          <p className="oa-lead">I work with coding agents every day across many repositories. The process below grew from real problems: agents overwriting each other, tests that proved nothing, and reviews by the same model that wrote the code.</p>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>How several coding agents share one codebase</h2>
          <ol className="oa-loop">{LOOP.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>
          <p className="oa-small" style={{ marginTop: 18 }}>This site was built with the same process. Agents wrote much of the code from my brief, and its pull request is public.</p>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Open-source work</h2>
          <div className="oa-rows">
            <div><h3><a href="https://github.com/frankxai/agentic-creator-os">Agentic Creator OS</a></h3><p>More than 70 agent skills with commands, agent profiles and safety checks, installable in Codex, Claude Code and other coding tools. The collection includes adapted open-source skills. The repository counts its own contents and fails the check when the documentation is out of date.</p></div>
            <div><h3><a href="https://github.com/frankxai/awesome-motion-design-agent-skills">Motion design agent skills</a></h3><p>Skills that teach coding agents web animation and programmatic video, with documented Codex support. 379 stars on GitHub on 29 December 2026.</p></div>
            <div><h3><a href="https://github.com/Starlight-Intelligence/starlight-evals">Starlight Evals</a></h3><p>Tests for complete AI systems, including memory, search and routing. Known weaknesses are listed beside the scores.</p></div>
          </div>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Starlight Mission Control and Cerebrum Atlas</h2>
          <p className="oa-lead">Two prototypes from the Supabase and Claude hackathon in Amsterdam in 2026, where I won a challenge. Mission Control shows what several agents are doing and where a person needs to step in. I described both in a <a href="https://www.linkedin.com/feed/update/urn:li:activity:7524209344381485058/">public recap</a>.</p>
        </div>
      </section>
      <section className="oa-section">
        <div className="oa-wrap">
          <h2>A small example from the telecom design</h2>
          <p className="oa-lead">The model must return a fixed format, may say that the cause is unknown, and cannot propose a change without evidence. The last rule is checked in code.</p>
          <CopyCode code={TRIAGE_SNIPPET} name="incident-triage.ts" />
        </div>
      </section>
    </>
  )
}

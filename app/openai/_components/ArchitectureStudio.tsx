'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import { KIND_LABEL } from '../_data/blueprints'
import { SCENARIOS, monthlyCase, type CostInputs, type Scenario } from '../_data/studio'

const VIEWS = ['Business', 'Security', 'Evaluation', 'Rollout', 'Economics'] as const
type View = (typeof VIEWS)[number]

/** Arrow keys move between tabs, as in the ARIA tabs pattern. */
function moveTab(event: KeyboardEvent<HTMLDivElement>, index: number, count: number, open: (next: number) => void) {
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!step) return
  event.preventDefault()
  const next = (index + step + count) % count
  open(next)
  event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
}

const euro = (value: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)

function Economics({ scenario }: { scenario: Scenario }) {
  const [input, setInput] = useState<CostInputs>(scenario.cost)
  const result = monthlyCase(input)
  const fields: [keyof CostInputs, string, number, number, number][] = [
    ['cases', scenario.costUnit, 0, 1000000, 100],
    ['minutesSaved', 'Minutes saved when a result is accepted', 0, 600, 1],
    ['accepted', 'Share of results people accept, in percent', 0, 100, 1],
    ['hourlyCost', 'Cost of one working hour, in euros', 0, 500, 1],
    ['runCost', 'Running cost for each case, in euros', 0, 100, 0.01],
    ['fixedCost', 'Fixed monthly cost, in euros', 0, 1000000, 500],
  ]
  return (
    <div className="oa-cost">
      <div className="oa-cost-in">
        {fields.map(([key, label, min, max, step]) => (
          <label key={key}>
            <span>{label.charAt(0).toUpperCase() + label.slice(1)}</span>
            <input
              type="number" inputMode="decimal" min={min} max={max} step={step} value={input[key]}
              onChange={event => {
                const value = event.target.valueAsNumber
                setInput(current => ({ ...current, [key]: Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : 0 }))
              }}
            />
          </label>
        ))}
      </div>
      <div className="oa-cost-out" role="status">
        <p>Net value each month</p>
        <strong>{euro(result.net)}</strong>
        <dl>
          <div><dt>Time returned to people</dt><dd>{euro(result.value)}</dd></div>
          <div><dt>Running and fixed cost</dt><dd>{euro(result.cost)}</dd></div>
          <div><dt>Pays for itself when people accept</dt><dd>{result.breakEven === null ? 'No value yet' : result.breakEven > 100 ? 'Not reachable' : `${Math.ceil(result.breakEven)}% of results`}</dd></div>
        </dl>
        <p className="oa-note">Example inputs for discussion. They come from no customer. Saved time becomes money only when the team uses it for other work.</p>
      </div>
    </div>
  )
}

function ViewContent({ view, scenario }: { view: View; scenario: Scenario }) {
  const list = (title: string, items: string[]) => (
    <div><h4>{title}</h4><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></div>
  )
  if (view === 'Business') {
    return (
      <div className="oa-cols">
        {list('People in the room', scenario.people)}
        {list('Constraints to design for', scenario.constraints)}
        <div><h4>OpenAI products</h4>{scenario.products.map(item => <p key={item.name}><b>{item.name}.</b> {item.why}</p>)}</div>
      </div>
    )
  }
  if (view === 'Security') return <div className="oa-cols oa-cols-2">{list('Identity, permissions and data', scenario.security)}<div><h4>Where people stay in charge</h4>{scenario.nodes.filter(node => node.kind === 'human' || node.kind === 'gate').map(node => <p key={node.id}><b>{node.name}.</b> {node.boundary}</p>)}</div></div>
  if (view === 'Evaluation') return <div className="oa-cols oa-cols-2">{list('Tests before release', scenario.evaluation)}{list('Numbers to watch after release', scenario.metrics)}</div>
  if (view === 'Rollout') {
    return (
      <ol className="oa-phase-list">
        {scenario.phases.map(phase => <li key={phase.when}><h4>{phase.when}</h4><p>{phase.what}</p><p><b>Continue when:</b> {phase.exit}</p></li>)}
      </ol>
    )
  }
  return <Economics key={scenario.id} scenario={scenario} />
}

export function ArchitectureStudio() {
  const id = useId()
  const [index, setIndex] = useState(0)
  const [nodeIndex, setNodeIndex] = useState(1)
  const [viewIndex, setViewIndex] = useState(0)
  const scenario = SCENARIOS[index]
  const node = scenario.nodes[nodeIndex]

  function openScenario(next: number) {
    setIndex(next)
    setNodeIndex(Math.max(0, SCENARIOS[next].nodes.findIndex(item => item.kind === 'openai')))
  }

  return (
    <div className="oa-studio">
      <div className="oa-studio-tabs" role="tablist" aria-label="Reference scenario" onKeyDown={event => moveTab(event, index, SCENARIOS.length, openScenario)}>
        {SCENARIOS.map((item, i) => (
          <button key={item.id} type="button" role="tab" id={`${id}-s${i}`} aria-selected={i === index} aria-controls={`${id}-panel`} tabIndex={i === index ? 0 : -1} onClick={() => openScenario(i)}>
            {item.tab}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-s${index}`} className="oa-studio-body">
        <div className="oa-studio-head">
          <h3>{scenario.title}</h3>
          <p>{scenario.objective}</p>
        </div>

        <ol className="oa-line" key={scenario.id} aria-label="How a request moves through the design">
          {scenario.nodes.map((item, i) => (
            <li key={item.id}>
              <button type="button" data-kind={item.kind} aria-pressed={i === nodeIndex} aria-controls={`${id}-node`} onClick={() => setNodeIndex(i)}>
                <i aria-hidden="true" />
                <b>{item.name}</b>
                <span>{item.role}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="oa-node-detail" id={`${id}-node`} aria-live="polite">
          <div><p className="oa-kind" data-kind={node.kind}>{KIND_LABEL[node.kind]}</p><h4>{node.name}</h4></div>
          <div><h5>What it does</h5><p>{node.does}</p></div>
          <div><h5>Its boundary</h5><p>{node.boundary}</p></div>
          <div><h5>When it fails</h5><p>{node.failure}</p></div>
        </div>

        <div className="oa-view-tabs" role="tablist" aria-label="View of this scenario" onKeyDown={event => moveTab(event, viewIndex, VIEWS.length, setViewIndex)}>
          {VIEWS.map((view, i) => (
            <button key={view} type="button" role="tab" id={`${id}-v${i}`} aria-selected={i === viewIndex} aria-controls={`${id}-view`} tabIndex={i === viewIndex ? 0 : -1} onClick={() => setViewIndex(i)}>{view}</button>
          ))}
        </div>
        <div id={`${id}-view`} role="tabpanel" aria-labelledby={`${id}-v${viewIndex}`} className="oa-view">
          <ViewContent view={VIEWS[viewIndex]} scenario={scenario} />
        </div>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { BLUEPRINTS, KIND_LABEL, PERIMETER, SPINE, WORKSPACE, type Blueprint, type BlueprintNode } from '../_data/blueprints'
import { NodeIcon } from './tech-icons'

const SHARED = [...PERIMETER, ...SPINE, WORKSPACE]

function findNode(blueprint: Blueprint, id: string): BlueprintNode {
  return (
    blueprint.planes.flatMap(plane => plane.nodes).find(node => node.id === id) ??
    SHARED.find(node => node.id === id) ??
    blueprint.planes[0].nodes[0]
  )
}

export function BlueprintExplorer() {
  const [sector, setSector] = useState(0)
  const [selected, setSelected] = useState(BLUEPRINTS[0].start)
  const map = useRef<HTMLDivElement>(null)
  const inspector = useRef<HTMLElement>(null)
  const blueprint = BLUEPRINTS[sector]
  const node = findNode(blueprint, selected)

  function openSector(index: number) {
    setSector(index)
    setSelected(BLUEPRINTS[index].start)
  }

  // Links such as /openai/blueprints#regulated open the matching sector.
  useEffect(() => {
    const read = () => {
      const index = BLUEPRINTS.findIndex(item => `#${item.id}` === window.location.hash)
      if (index >= 0) openSector(index)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (sector + step + BLUEPRINTS.length) % BLUEPRINTS.length
    openSector(next)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
  }

  function onMapKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0
    if (!step || !map.current) return
    const buttons = [...map.current.querySelectorAll<HTMLButtonElement>('button[data-node]')]
    const next = buttons[buttons.indexOf(document.activeElement as HTMLButtonElement) + step]
    if (!next) return
    event.preventDefault()
    next.focus()
    setSelected(next.dataset.node ?? selected)
  }

  function select(id: string) {
    setSelected(id)
    if (window.matchMedia('(max-width: 1000px)').matches) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      // Focus moves with the view, so Tab continues from the details and not from the diagram above.
      requestAnimationFrame(() => {
        inspector.current?.focus({ preventScroll: true })
        inspector.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
      })
    }
  }

  function backToMap() {
    const selectedButton = map.current?.querySelector<HTMLButtonElement>(`button[data-node="${node.id}"]`)
    selectedButton?.focus({ preventScroll: true })
    selectedButton?.scrollIntoView({ block: 'center' })
  }

  const button = (item: BlueprintNode) => (
    <button
      key={item.id}
      type="button"
      data-node={item.id}
      data-kind={item.kind}
      className="oa-node"
      aria-pressed={item.id === node.id}
      onClick={() => select(item.id)}
    >
      <NodeIcon node={item} />
      <b>{item.name}</b>
      <span>{item.detail}</span>
    </button>
  )

  return (
    <div className="oa-explorer">
      <div className="oa-tabs" role="tablist" aria-label="Industry" onKeyDown={onTabKey}>
        {BLUEPRINTS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`oa-tab-${item.id}`}
            aria-selected={index === sector}
            aria-controls="oa-blueprint"
            tabIndex={index === sector ? 0 : -1}
            onClick={() => openSector(index)}
          >
            {item.tab}
          </button>
        ))}
      </div>

      <div id="oa-blueprint" role="tabpanel" aria-labelledby={`oa-tab-${blueprint.id}`} className="oa-board">
        <div className="oa-map" ref={map} onKeyDown={onMapKey}>
          <div className="oa-map-head">
            <h3>{blueprint.title}</h3>
            <p>{blueprint.summary}</p>
          </div>
          <div className="oa-band">
            <h4>Every request passes here first</h4>
            <div className="oa-row oa-row-3">{PERIMETER.map(button)}</div>
          </div>
          {blueprint.planes.map(plane => (
            <div className="oa-plane" key={plane.id}>
              <h4>{plane.name}</h4>
              <p>{plane.outcome}</p>
              <div className="oa-row oa-flow">{plane.nodes.map(button)}</div>
            </div>
          ))}
          <div className="oa-band">
            <h4>For employees outside these three processes</h4>
            <div className="oa-row oa-row-1">{button(WORKSPACE)}</div>
          </div>
          <div className="oa-band">
            <h4>Tests and evidence under all of it</h4>
            <div className="oa-row oa-row-5">{SPINE.map(button)}</div>
          </div>
        </div>

        <aside className="oa-inspector" ref={inspector} tabIndex={-1} aria-live="polite" aria-label="Details of the selected part">
          <p className="oa-kind" data-kind={node.kind}>{KIND_LABEL[node.kind]}</p>
          <h3>{node.name}</h3>
          <p>{node.detail}</p>
          <dl>
            <div><dt>Why it sits here</dt><dd>{node.boundary}</dd></div>
            <div><dt>Design target</dt><dd>{node.target}</dd></div>
            <div><dt>Security and compliance</dt><dd>{node.control}</dd></div>
            <div><dt>Test before release</dt><dd>{node.evalGate}</dd></div>
          </dl>
          <p className="oa-first"><b>Where I would start:</b> {blueprint.firstProject}</p>
          <button type="button" className="oa-back oa-link-button" onClick={backToMap}>Back to {node.name} in the design</button>
        </aside>
      </div>
    </div>
  )
}

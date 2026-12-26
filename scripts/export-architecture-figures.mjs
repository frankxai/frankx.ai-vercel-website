#!/usr/bin/env node
/**
 * Deterministic exporter for Flagship Architecture Case Studies.
 * Reads the typed ArchitectureSpec objects from data/ai-architecture/case-studies/
 * via Node's native TypeScript loader or compiled bundle (run with `npx tsx` or
 * `node --experimental-strip-types`), and writes:
 *   1. public/data/ai-architecture/case-studies/<slug>.spec.json
 *   2. public/images/ai-architecture/case-studies/<slug>.svg
 *   3. public/images/ai-architecture/case-studies/<slug>.svg.vis.provenance.json
 *
 * Purely deterministic code generation — zero AI image models, zero network calls.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FLAGSHIP_CASE_STUDIES } from '../data/ai-architecture/case-studies/index.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA_OUT = path.join(ROOT, 'public', 'data', 'ai-architecture', 'case-studies')
const SVG_OUT = path.join(ROOT, 'public', 'images', 'ai-architecture', 'case-studies')

const NODE_W = 166
const NODE_H = 66

const KIND_ACCENT = {
  actor: '#94a3b8',
  edge: '#06b6d4',
  model: '#67e8f9',
  storage: '#10b981',
  gate: '#f59e0b',
  verifier: '#34d399',
}

const EDGE_COLOR = {
  observed: '#94a3b8',
  async: '#06b6d4',
  retry: '#06b6d4',
  blocked: '#f43f5e',
  failed: '#f43f5e',
  proposed: '#64748b',
}

const EDGE_DASH = {
  observed: '',
  async: 'stroke-dasharray="2 5"',
  retry: 'stroke-dasharray="6 3"',
  blocked: 'stroke-dasharray="4 3"',
  failed: 'stroke-dasharray="5 3"',
  proposed: 'stroke-dasharray="7 5"',
}

const BOUNDARY_STYLE = {
  tenant: { stroke: 'rgba(16,185,129,0.34)', fill: 'rgba(16,185,129,0.03)', text: '#6ee7b7' },
  provider: { stroke: 'rgba(6,182,212,0.34)', fill: 'rgba(6,182,212,0.03)', text: '#67e8f9' },
  trust: { stroke: 'rgba(245,158,11,0.36)', fill: 'rgba(245,158,11,0.03)', text: '#fcd34d' },
  'human-gate': { stroke: 'rgba(245,158,11,0.5)', fill: 'rgba(245,158,11,0.045)', text: '#fde68a' },
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

function edgePath(edge, nodeMap) {
  const from = nodeMap.get(edge.from)
  const to = nodeMap.get(edge.to)
  if (!from || !to) return null
  const dx = to.x - from.x
  const dy = to.y - from.y
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const x1 = horizontal ? from.x + (dx >= 0 ? NODE_W / 2 : -NODE_W / 2) : from.x
  const y1 = horizontal ? from.y : from.y + (dy >= 0 ? NODE_H / 2 : -NODE_H / 2)
  const x2 = horizontal ? to.x + (dx >= 0 ? -NODE_W / 2 : NODE_W / 2) : to.x
  const y2 = horizontal ? to.y : to.y + (dy >= 0 ? -NODE_H / 2 : NODE_H / 2)
  const offset = edge.curveOffset ?? (edge.semantics === 'retry' ? -42 : 0)
  const cx = (x1 + x2) / 2 + (horizontal ? 0 : offset)
  const cy = (y1 + y2) / 2 + (horizontal ? offset : 0)
  if (offset !== 0) {
    return {
      d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
      mx: 0.25 * x1 + 0.5 * cx + 0.25 * x2 + (edge.labelOffset?.dx ?? 0),
      my: 0.25 * y1 + 0.5 * cy + 0.25 * y2 + (edge.labelOffset?.dy ?? 0),
    }
  }
  return {
    d: `M ${x1} ${y1} L ${x2} ${y2}`,
    mx: (x1 + x2) / 2 + (edge.labelOffset?.dx ?? 0),
    my: (y1 + y2) / 2 + (edge.labelOffset?.dy ?? 0),
  }
}

function renderNodeShape(node) {
  const x = node.x - NODE_W / 2
  const y = node.y - NODE_H / 2
  const accent = KIND_ACCENT[node.kind] ?? '#94a3b8'
  if (node.kind === 'storage') {
    return `<rect x="${x}" y="${y + 6}" width="${NODE_W}" height="${NODE_H - 12}" fill="#101216" stroke="${accent}" stroke-width="1.35"/>
      <ellipse cx="${node.x}" cy="${y + 6}" rx="${NODE_W / 2}" ry="8" fill="#14171d" stroke="${accent}" stroke-width="1.35"/>
      <path d="M ${x} ${y + NODE_H - 6} A ${NODE_W / 2} 8 0 0 0 ${x + NODE_W} ${y + NODE_H - 6}" fill="#101216" stroke="${accent}" stroke-width="1.35"/>`
  }
  if (node.kind === 'gate') {
    const cut = 12
    const pts = `${x + cut},${y} ${x + NODE_W - cut},${y} ${x + NODE_W},${y + cut} ${x + NODE_W},${y + NODE_H - cut} ${x + NODE_W - cut},${y + NODE_H} ${x + cut},${y + NODE_H} ${x},${y + NODE_H - cut} ${x},${y + cut}`
    return `<polygon points="${pts}" fill="#12141a" stroke="${accent}" stroke-width="1.5"/>`
  }
  if (node.kind === 'model') {
    return `<rect x="${x}" y="${y}" width="${NODE_W}" height="${NODE_H}" rx="16" fill="#101216" stroke="${accent}" stroke-width="1.35"/>`
  }
  return `<rect x="${x}" y="${y}" width="${NODE_W}" height="${NODE_H}" rx="10" fill="#101216" stroke="${accent}" stroke-width="1.35"/>`
}

function buildSvg(study) {
  const { spec } = study
  const W = spec.viewBox.width
  const headerH = 74
  const footerH = 54
  const H = spec.viewBox.height + headerH + footerH
  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]))

  const boundariesSvg = spec.boundaries
    .map((b) => {
      const st = BOUNDARY_STYLE[b.kind] ?? BOUNDARY_STYLE.tenant
      return `<rect x="${b.x}" y="${b.y + headerH}" width="${b.width}" height="${b.height}" rx="14" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.15" stroke-dasharray="5 4"/>
      <text x="${b.x + 12}" y="${b.y + headerH + 18}" fill="${st.text}" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(b.label)}</text>`
    })
    .join('\n  ')

  const edgesSvg = spec.edges
    .map((e) => {
      const p = edgePath(e, nodeMap)
      if (!p) return ''
      const color = EDGE_COLOR[e.semantics] ?? '#94a3b8'
      const dash = EDGE_DASH[e.semantics] ?? ''
      return `<path d="${p.d}" transform="translate(0 ${headerH})" fill="none" stroke="${color}" stroke-width="1.5" ${dash} marker-end="url(#arrow-${e.semantics})"/>`
    })
    .join('\n  ')

  const edgeLabelsSvg = spec.edges
    .map((e) => {
      const p = edgePath(e, nodeMap)
      if (!p) return ''
      const pillW = Math.min(148, e.op.length * 6.4 + 16)
      return `<rect x="${p.mx - pillW / 2}" y="${p.my + headerH - 9.5}" width="${pillW}" height="19" rx="5" fill="#0a0a0b" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>
      <text x="${p.mx}" y="${p.my + headerH + 3.2}" text-anchor="middle" fill="#cbd5e1" font-size="9" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(e.op)}</text>`
    })
    .join('\n  ')

  const nodesSvg = spec.nodes
    .map((n) => {
      const x = n.x - NODE_W / 2
      const y = n.y + headerH - NODE_H / 2
      const accent = KIND_ACCENT[n.kind] ?? '#94a3b8'
      const shifted = { ...n, y: n.y + headerH }
      return `${renderNodeShape(shifted)}
      <circle cx="${x + 14}" cy="${y + (n.kind === 'storage' ? 20 : 12)}" r="3.2" fill="${accent}"/>
      <text x="${x + 22}" y="${y + (n.kind === 'storage' ? 23 : 15)}" fill="#94a3b8" font-size="9" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(n.kind)}</text>
      <text x="${n.x}" y="${y + (n.kind === 'storage' ? 40 : 37)}" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="600" font-family="Inter, system-ui, -apple-system, sans-serif">${esc(n.label)}</text>
      <text x="${n.x}" y="${y + (n.kind === 'storage' ? 54 : 53)}" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(n.runtime)}</text>`
    })
    .join('\n  ')

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(study.number)} — ${esc(study.title)}: ${esc(spec.title)}</title>
  <desc id="desc">${esc(study.leadSummary)}</desc>
  <defs>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
    </pattern>
    <marker id="arrow-observed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/></marker>
    <marker id="arrow-async" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4"/></marker>
    <marker id="arrow-retry" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4"/></marker>
    <marker id="arrow-blocked" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/></marker>
    <marker id="arrow-failed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/></marker>
    <marker id="arrow-proposed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/></marker>
  </defs>
  <rect width="${W}" height="${H}" fill="#0a0a0b"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <line x1="0" y1="${headerH}" x2="${W}" y2="${headerH}" stroke="rgba(255,255,255,0.1)"/>
  <text x="24" y="28" fill="#10b981" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">FrankX × Starlight Intelligence · Case study ${esc(study.number)} · ${esc(study.maturityLabel)}</text>
  <text x="24" y="53" fill="#f8fafc" font-size="20" font-weight="600" font-family="Inter, system-ui, -apple-system, sans-serif">${esc(study.title)}</text>
  <text x="${W - 24}" y="28" text-anchor="end" fill="#94a3b8" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(spec.id)} v${esc(spec.version)}</text>
  <text x="${W - 24}" y="53" text-anchor="end" fill="#cbd5e1" font-size="11.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(study.heroMetric.value)}</text>
  ${boundariesSvg}
  ${edgesSvg}
  ${nodesSvg}
  ${edgeLabelsSvg}
  <line x1="0" y1="${H - footerH}" x2="${W}" y2="${H - footerH}" stroke="rgba(255,255,255,0.1)"/>
  <text x="24" y="${H - 32}" fill="#94a3b8" font-size="10" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">Legend: solid = observed · dotted = async · dashed cyan = retry · dashed rose = blocked/failed · dashed muted = proposed</text>
  <text x="24" y="${H - 12}" fill="#94a3b8" font-size="10" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">Source: ${esc(spec.provenance.sourceSha)} (${esc(spec.provenance.verifiedDate)})</text>
</svg>
`
}

fs.mkdirSync(DATA_OUT, { recursive: true })
fs.mkdirSync(SVG_OUT, { recursive: true })

for (const study of FLAGSHIP_CASE_STUDIES) {
  const specJson = JSON.stringify(
    {
      schemaVersion: '1.0.0',
      slug: study.slug,
      number: study.number,
      title: study.title,
      maturity: study.maturity,
      maturityLabel: study.maturityLabel,
      maturityNote: study.maturityNote,
      evidenceRefs: study.evidenceRefs,
      spec: study.spec,
    },
    null,
    2,
  ) + '\n'
  const specPath = path.join(DATA_OUT, `${study.slug}.spec.json`)
  fs.writeFileSync(specPath, specJson, 'utf8')

  const svg = buildSvg(study)
  const svgPath = path.join(SVG_OUT, `${study.slug}.svg`)
  fs.writeFileSync(svgPath, svg, 'utf8')

  const provenance = {
    asset_id: `frankx-arch-case-study-${study.number}-${study.slug}`,
    generator: 'scripts/export-architecture-figures.mjs',
    generation_mode: 'deterministic-vector-code',
    ai_image_model_used: null,
    sha256: sha256(svg),
    spec_sha256: sha256(specJson),
    source_sha: study.spec.provenance.sourceSha,
    verified_date: study.spec.provenance.verifiedDate,
    rights_status: 'owned',
    publication_state: 'draft-pr-pending-cross-vendor-review',
    maturity: study.maturity,
  }
  fs.writeFileSync(`${svgPath}.vis.provenance.json`, JSON.stringify(provenance, null, 2) + '\n', 'utf8')
}

console.log(`Exported ${FLAGSHIP_CASE_STUDIES.length} ArchitectureSpec JSON files, static SVGs, and VIS provenance sidecars.`)

/**
 * Resource graphics, drawn from what the tools actually return.
 *
 * Each picture runs the tool on its own example and draws the result, so a changed rule changes
 * the picture. This covers cards and share images for a resource. Diagrams with their own spec
 * still belong to scripts/compile-brand-diagrams.mjs in starlight-design-intelligence.
 *
 * Pure layout: the caller supplies `measure`, so text is placed with real font widths.
 */
import { checkFollowUp, LEVEL_LABEL, SAMPLE_DRAFTS, SAMPLE_NOTES, type Level } from './commitment-check.ts'
import { fonts, tokens } from './tokens.ts'
import { decide, SAMPLE_ANSWERS } from './where-to-run.ts'

export const FORMATS = {
  wide: { width: 1600, height: 900 },
  square: { width: 1080, height: 1080 },
  social: { width: 1200, height: 630 },
} as const
export const GRAPHICS = ['commitment-check', 'where-to-run'] as const
export type FormatId = keyof typeof FORMATS
export type GraphicId = (typeof GRAPHICS)[number]
export type Measure = (text: string, font: string) => number

const HEADLINE: Record<GraphicId, string> = {
  'commitment-check': 'Check an AI message against your notes',
  'where-to-run': 'Decide where an AI workload may run',
}
const TONE: Record<Level, string> = { supported: tokens.accent, unknown: tokens.lineStrong, unsupported: tokens.warn }

/** The tool output each picture depends on. Hashed into the manifest to detect stale images. */
export function graphicModel(id: GraphicId): unknown {
  return id === 'commitment-check' ? checkFollowUp(SAMPLE_NOTES, SAMPLE_DRAFTS.invented.text) : decide(SAMPLE_ANSWERS)
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

type Style = { size: number; fill?: string; weight?: number; display?: boolean }

export function compileGraphic(id: GraphicId, format: FormatId, measure: Measure): string {
  const { width, height } = FORMATS[format]
  const out: string[] = []
  const fontOf = (s: Style) => `${s.weight ?? 400} ${s.size}px ${s.display ? fonts.display : fonts.body}`

  const wrap = (text: string, max: number, s: Style) => {
    const lines: string[] = []
    let line = ''
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && measure(next, fontOf(s)) > max) {
        lines.push(line)
        line = word
      } else line = next
    }
    return line ? [...lines, line] : lines
  }
  /** Writes wrapped text from a top edge. Returns the bottom edge and the end of the last line. */
  const write = (text: string, x: number, top: number, max: number, s: Style, underline?: { color: string; dashed: boolean }) => {
    const leading = Math.round(s.size * (s.display ? 1.16 : 1.4))
    let y = top + s.size
    let end = x
    wrap(text, max, s).forEach((line, i) => {
      if (i) y += leading
      const w = measure(line, fontOf(s))
      end = x + w
      out.push(
        `<text x="${x}" y="${y}" font-family="${esc(s.display ? fonts.display : fonts.body)}" font-size="${s.size}" font-weight="${s.weight ?? 400}" fill="${s.fill ?? tokens.text}"${s.display ? ` letter-spacing="${(-0.025 * s.size).toFixed(2)}"` : ''}>${esc(line)}</text>`,
      )
      if (underline)
        out.push(
          `<path d="M${x} ${y + s.size * 0.32}H${Math.round(end)}" stroke="${underline.color}" stroke-width="3" fill="none"${underline.dashed ? ' stroke-dasharray="4 8"' : ''} stroke-linecap="round"/>`,
        )
    })
    return { bottom: y + Math.round(s.size * 0.4), end, lastY: y - s.size * 0.35 }
  }
  /** Runs level to the edge of the left column, then curves, so it never crosses the text there. */
  const thread = (x1: number, y1: number, edge: number, x2: number, y2: number, color: string, dashed: boolean) => {
    const turn = Math.max(x1, edge)
    const bend = (x2 - turn) * 0.5
    out.push(
      `<path data-thread="" d="M${Math.round(x1)} ${Math.round(y1)}H${Math.round(turn)}C${Math.round(turn + bend)} ${Math.round(y1)} ${Math.round(x2 - bend)} ${Math.round(y2)} ${Math.round(x2)} ${Math.round(y2)}" stroke="${color}" stroke-width="3" fill="none"${dashed ? ' stroke-dasharray="4 10"' : ''} stroke-linecap="round"/>`,
    )
  }

  const pad = Math.round(width * (format === 'square' ? 0.074 : 0.06))
  const inner = width - pad * 2
  const base = format === 'wide' ? 39 : format === 'square' ? 39 : 26
  const small = Math.round(base * 0.82)
  let top = pad

  if (format === 'social') {
    top = write(HEADLINE[id], pad, pad - 8, inner, { size: 46, weight: 600, display: true }).bottom + 34
    write('FrankX Resources', pad, height - pad - 6, inner, { size: 23, fill: tokens.textQuiet })
  }
  const bottom = height - pad - (format === 'social' ? 42 : 0)
  if (format === 'wide') {
    const [left, right] = id === 'commitment-check' ? ['Your notes', 'The AI’s draft'] : ['Your answers', 'Where it can run']
    write(left, pad, top + 14, inner * 0.36, { size: small, fill: tokens.textQuiet })
    write(right, pad + inner * (id === 'commitment-check' ? 0.56 : 0.54), top + 14, inner * 0.44, { size: small, fill: tokens.textQuiet })
    top += 78
  }

  if (id === 'commitment-check') {
    const result = checkFollowUp(SAMPLE_NOTES, SAMPLE_DRAFTS.invented.text)
    // One sentence of notes to a line, except the open launch, which the notes state in two.
    const notes = result.findings.filter((f) => f.kind !== 'message').map((f) => ({ f, text: SAMPLE_NOTES.slice(f.source!.start, f.source!.end) }))
    const picks = format === 'wide' ? result.findings.filter((f) => f.kind !== 'message' || f.level === 'unsupported') : result.findings.filter((f) => f.level === 'unsupported' || f.marker === 1)
    const leftW = inner * 0.4
    const rightX = pad + inner * 0.56
    const rightW = inner * 0.44
    const noteStep = (bottom - top) / notes.length
    const textHeight = (n: number, size: number) => size + Math.round(size * 1.4) * (n - 1) + Math.round(size * 0.4)
    const heights = picks.map((f) => textHeight(wrap(f.text, rightW, { size: base }).length, base) + textHeight(1, small))
    const spare = bottom - top - heights.reduce((a, b) => a + b, 0)
    const space = Math.min(spare / picks.length, base * 2.6)
    let rowTop = top + (format === 'wide' ? (spare - space * (picks.length - 1)) / 2 : 12)
    const ends = new Map<number, { x: number; y: number }>()
    notes.forEach(({ f, text }, i) => {
      const e = write(text, pad, top + noteStep * i + (format === 'wide' ? 36 : 12), leftW, { size: base }, { color: TONE[f.level], dashed: f.level === 'unsupported' })
      ends.set(f.marker, { x: e.end + 16, y: e.lastY })
    })
    picks.forEach((f, i) => {
      const y = rowTop
      rowTop += heights[i] + space
      const label = LEVEL_LABEL[f.level]
      out.push('<g data-node="">')
      const first = write(f.text, rightX, y, rightW, { size: base })
      write(label, rightX, first.bottom, rightW, { size: small, weight: 600, fill: f.level === 'unknown' ? tokens.textQuiet : TONE[f.level] })
      out.push('</g>')
      // Message lines rest on whichever note holds the same words.
      const home = ends.get(f.marker) ?? ends.get(notes.find((n) => f.source && n.f.source!.start <= f.source.start && n.f.source!.end >= f.source.end)?.f.marker ?? -1)
      if (home) thread(home.x, home.y, pad + leftW, rightX - 20, y + base * 0.65, TONE[f.level], f.level === 'unsupported')
    })
  } else {
    const p = decide(SAMPLE_ANSWERS)
    const answers = [
      { q: 'data', text: 'Personal or client data' },
      { q: 'boundary', text: 'Stays in the EU' },
      { q: 'openModel', text: 'No open model tested' },
      { q: 'operator', text: 'Nobody to run a server' },
    ] as const
    const leftW = inner * 0.36
    const rightX = pad + inner * 0.54
    const rightW = inner * 0.46
    const step = (bottom - top) / 4
    const ends = new Map<string, { x: number; y: number }>()
    const offset = format === 'wide' ? 44 : 10
    answers.forEach((a, i) => {
      const e = write(a.text, pad, top + step * i + offset, leftW, { size: base })
      ends.set(a.q, { x: e.end + 18, y: e.lastY })
    })
    p.options.forEach((o, i) => {
      const y = top + step * i + offset
      const chosen = o.id === p.choice
      out.push('<g data-node="">')
      const first = write(o.short, rightX, y, rightW, { size: base, weight: chosen ? 600 : 400, fill: chosen ? tokens.text : tokens.textSoft })
      write(chosen ? 'Run it here' : 'Ruled out', rightX, first.bottom, rightW, { size: small, weight: 600, fill: chosen ? tokens.accent : tokens.warn })
      out.push('</g>')
      if (chosen) out.push(`<path d="M${rightX - 26} ${y - 2}V${first.bottom + small * 1.3}" stroke="${tokens.accent}" stroke-width="5" stroke-linecap="round"/>`)
      for (const b of o.blockedBy) {
        const from = ends.get(b.question)!
        thread(from.x, from.y, pad + leftW, rightX - 20, y + base * 0.65, tokens.warn, true)
      }
    })
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(HEADLINE[id])}"><rect width="${width}" height="${height}" fill="${tokens.space}"/>${out.join('')}</svg>`
}

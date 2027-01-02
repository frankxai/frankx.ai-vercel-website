#!/usr/bin/env node
/**
 * Local end-to-end dry run. Never publishes, never writes to GitHub, never
 * touches production Supabase. AUTO_PUBLISH is ignored unless --publish is
 * also passed, and --publish is refused in this script.
 */
import fs from 'node:fs'
import path from 'node:path'
import { buildCalendar } from './calendar.mjs'
import { buildDeterministicDraft, draftWithAi, renderMdx } from './draft.mjs'
import { runQualityGate } from './quality-gate.mjs'

const outDir = path.join(process.cwd(), '.content-pipeline/dry-run')
const useAi = process.argv.includes('--ai')
const today = process.argv.find((arg) => arg.startsWith('--date='))?.slice(7) || '2027-01-04'

if (process.argv.includes('--publish')) {
  console.error('dry-run refuses --publish')
  process.exit(1)
}

const calendar = buildCalendar()
const topic = calendar.find((item) => item.plannedDate <= today && item.status === 'queued') || calendar[0]
const draft = useAi ? await draftWithAi(topic) : buildDeterministicDraft(topic)
const mdx = renderMdx(draft)
const gate = runQualityGate({ mdx })

fs.mkdirSync(outDir, { recursive: true })
const mdxPath = path.join(outDir, `${draft.slug}.mdx`)
const imagePath = path.join(outDir, `${draft.slug}-hero.svg`)
const receiptPath = path.join(outDir, 'receipt.json')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" role="img" aria-label="${draft.imageAlt}">
  <rect width="1200" height="630" fill="#0a0a0b"/>
  <text x="64" y="320" fill="#f5f5f5" font-size="36" font-family="Georgia, serif">${topic.title}</text>
</svg>
`

fs.writeFileSync(mdxPath, mdx)
fs.writeFileSync(imagePath, svg)

const autoPublish = String(process.env.AUTO_PUBLISH || 'false').toLowerCase() === 'true'
const status = gate.pass ? 'gated' : 'failed'
const receipt = {
  mode: 'dry-run',
  autoPublish,
  published: false,
  topic,
  status,
  gate,
  mdxPath,
  imagePath,
  note: 'Dry-run writes a gated MDX file locally. GitHub, IndexNow, and Supabase stay untouched.',
}
fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2))

console.log(JSON.stringify(receipt, null, 2))
if (!gate.pass) process.exit(1)

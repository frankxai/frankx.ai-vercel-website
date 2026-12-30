import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { loadFunnel } from './config.js'
import { renderLlms, renderOffers, renderPage } from './render.js'

try {
  const funnel = loadFunnel(process.argv[2])
  const out = process.argv[3] ?? 'site'
  mkdirSync(out, { recursive: true })
  const files = { 'index.html': renderPage(funnel), 'llms.txt': renderLlms(funnel), 'offers.json': renderOffers(funnel) }
  for (const [name, content] of Object.entries(files)) writeFileSync(join(out, name), content)
  console.log(`Wrote ${Object.keys(files).join(', ')} to ${out}/`)
} catch (error) {
  console.error((error as Error).message)
  process.exitCode = 1
}

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const ROOT = resolve(HERE, '../..')
export const IMAGES = resolve(ROOT, 'public/images/resource-studio')
export const sha = (data) => createHash('sha256').update(data).digest('hex')

export const FONT_FILES = [
  { family: 'Inter Variable', weight: '100 900', file: 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2' },
  { family: 'Poppins', weight: '600', file: 'node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2' },
  { family: 'JetBrains Mono', weight: '400', file: 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2' },
]

/** Changes when the tool output, the layout code or a colour changes. */
export async function graphicSource(id) {
  const { graphicModel } = await import(resolve(ROOT, 'lib/resource-studio/graphics.ts'))
  const { tokens, fonts } = await import(resolve(ROOT, 'lib/resource-studio/tokens.ts'))
  return sha(
    JSON.stringify(graphicModel(id)) +
      readFileSync(resolve(ROOT, 'lib/resource-studio/graphics.ts'), 'utf8') +
      JSON.stringify([tokens, fonts]),
  )
}

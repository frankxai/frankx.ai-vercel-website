/**
 * Compiles every resource graphic, checks it, and writes WebP and PNG files plus a manifest.
 *
 *   node --experimental-strip-types scripts/compile-graphics.mjs
 *
 * Fails, and writes nothing, when text leaves the canvas, touches other text, crowds
 * the item above it, is crossed by a thread, or drops below 4.5:1 contrast. Uses the Chromium already installed for Playwright.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { build } from 'esbuild'

import { FONT_FILES, graphicSource, HERE, IMAGES, ROOT, sha } from './shared.mjs'
import { FORMATS, GRAPHICS } from '../../../lib/resource-studio/graphics.ts'
import { contrast, tokens } from '../../../lib/resource-studio/tokens.ts'

const { chromium } = createRequire(import.meta.url)('playwright')

const bundle = await build({
  stdin: { contents: `export * from './lib/resource-studio/graphics.ts'`, resolveDir: ROOT, loader: 'ts' },
  bundle: true,
  format: 'iife',
  globalName: 'graphics',
  write: false,
})
const faces = FONT_FILES.map(
  (f) => `@font-face{font-family:'${f.family}';font-weight:${f.weight};src:url(data:font/woff2;base64,${readFileSync(resolve(HERE, f.file)).toString('base64')})}`,
).join('')

const browser = await chromium.launch()
const files = []
try {
  const page = await browser.newPage()
  await page.setContent(`<style>${faces}*{margin:0}svg{display:block}</style><div id="stage"></div>`)
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  await page.evaluate(() => Promise.all(['400 20px "Inter Variable"', '600 20px "Inter Variable"', '600 20px Poppins'].map((f) => document.fonts.load(f))))

  for (const id of GRAPHICS) {
    const source = await graphicSource(id)
    for (const [format, size] of Object.entries(FORMATS)) {
      await page.setViewportSize(size)
      const { boxes, crossed, crowded, svg } = await page.evaluate(
        ([gid, fid]) => {
          const ctx = document.createElement('canvas').getContext('2d')
          const measure = (text, font) => ((ctx.font = font), ctx.measureText(text).width)
          const markup = globalThis.graphics.compileGraphic(gid, fid, measure)
          document.getElementById('stage').innerHTML = markup
          const boxes = [...document.querySelectorAll('#stage text')].map((t) => {
            const { x, y, width, height } = t.getBBox()
            return { text: t.textContent, fill: t.getAttribute('fill'), x, y, width, height }
          })
          const crossed = new Set()
          for (const path of document.querySelectorAll('#stage [data-thread]')) {
            const length = path.getTotalLength()
            for (let at = 0; at <= length; at += 4) {
              const p = path.getPointAtLength(at)
              for (const b of boxes)
                if (p.x > b.x && p.x < b.x + b.width && p.y > b.y + b.height * 0.15 && p.y < b.y + b.height * 0.9) crossed.add(b.text)
            }
          }
          const nodes = [...document.querySelectorAll('#stage [data-node]')].map((g) => ({ box: g.getBBox(), text: g.textContent }))
          const crowded = nodes.slice(1).filter((n, i) => n.box.y - (nodes[i].box.y + nodes[i].box.height) < 12).map((n) => n.text)
          return { svg: markup, boxes, crowded, crossed: [...crossed] }
        },
        [id, format],
      )
      const problems = [...crossed.map((t) => `a thread crosses "${t}"`), ...crowded.map((t) => `"${t}" sits too close to the item above`)]
      boxes.forEach((b, i) => {
        if (b.x < 24 || b.y < 0 || b.x + b.width > size.width - 24 || b.y + b.height > size.height) problems.push(`"${b.text}" leaves the canvas`)
        if (contrast(b.fill, tokens.space) < 4.5) problems.push(`"${b.text}" is below 4.5:1`)
        // Line boxes include leading, so compare the inked middle of each line.
        const ink = (r) => ({ ...r, y: r.y + r.height * 0.2, height: r.height * 0.6 })
        for (const other of boxes.slice(i + 1)) {
          const [p, q] = [ink(b), ink(other)]
          if (p.x < q.x + q.width && q.x < p.x + p.width && p.y < q.y + q.height && q.y < p.y + p.height) problems.push(`"${b.text}" touches "${other.text}"`)
        }
      })
      if (problems.length) throw new Error(`${id} ${format}:\n  ${problems.join('\n  ')}`)

      const png = await page.screenshot({ type: 'png' })
      // Share images stay PNG, which every network accepts. Images in the page are WebP.
      const data =
        format === 'social'
          ? png
          : Buffer.from(
              await page.evaluate(async (b64) => {
                const img = new Image()
                img.src = `data:image/png;base64,${b64}`
                await img.decode()
                const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height })
                c.getContext('2d').drawImage(img, 0, 0)
                return c.toDataURL('image/webp', 0.92).split(',')[1]
              }, png.toString('base64')),
              'base64',
            )
      const file = `${id}-${format}.${format === 'social' ? 'png' : 'webp'}`
      files.push({ file, data, entry: { id, format, ...size, bytes: data.length, sha256: sha(data), svgSha256: sha(svg), source } })
      console.log(`${file}  ${(data.length / 1024).toFixed(0)} KB  ${boxes.length} text lines checked`)
    }
  }
} finally {
  await browser.close()
}

mkdirSync(IMAGES, { recursive: true })
for (const f of files) writeFileSync(resolve(IMAGES, f.file), f.data)
writeFileSync(
  resolve(IMAGES, 'manifest.json'),
  `${JSON.stringify({ generatedBy: 'experiments/resource-studio/scripts/compile-graphics.mjs', graphics: Object.fromEntries(files.map((f) => [f.file, f.entry])) }, null, 2)}\n`,
)

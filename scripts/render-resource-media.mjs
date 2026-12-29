#!/usr/bin/env node
/**
 * Renders cover, social card and carousel panels from content/resource-media/*.json.
 *
 *   node scripts/render-resource-media.mjs [--panels <dir>]
 *
 * Covers and social cards go to public/images/resources. Panels are for posts, so
 * they are written only when a directory is given. Text is typeset, never generated.
 */
import { mkdir, readFile, readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')

const SPECS = 'content/resource-media'
const OUT = 'public/images/resources'
const flag = process.argv.indexOf('--panels')
const panelDir = flag > 0 ? process.argv[flag + 1] : null

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const font = async (file) => (await readFile(`public/education/fonts/${file}`)).toString('base64')
const [inter, poppins] = await Promise.all([font('inter.woff2'), font('poppins-600.woff2')])

const css = `
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${inter});font-weight:100 900}
@font-face{font-family:Poppins;src:url(data:font/woff2;base64,${poppins});font-weight:600}
*{box-sizing:border-box;margin:0}
body{width:var(--w);height:var(--h);overflow:hidden;background:#0a0a0b;color:#fff;font-family:Inter;position:relative}
h1,h2,.n{font-family:Poppins;font-weight:600;letter-spacing:-.03em;line-height:1.06;text-wrap:balance}
.paper{background:#f3efe6;color:#171915;border-radius:36px}
.muted{color:rgba(255,255,255,.72)} .ink{color:#4e5149} .gold{color:#e9d8b4} .n{color:#8a6a2f;line-height:1}
.row{display:grid;grid-template-columns:1.6em 1fr;gap:12px;padding:26px 0;border-top:2px solid rgba(23,25,21,.14)}
.row b{display:block;font-weight:600}
.foot{position:absolute;display:flex;justify-content:space-between}`

const rows = (spec, size) =>
  spec.sheet.rows
    .map(([n, a, b]) => `<div class="row" style="font-size:${size}px"><span class="n" style="font-size:${size * 1.5}px">${n}</span><p style="font-size:${size}px;line-height:1.4"><b>${esc(a)}</b><span class="ink">${esc(b)}</span></p></div>`)
    .join('')

const wide = (spec, s) => `
<div style="position:absolute;left:${80 * s}px;top:${84 * s}px;width:${640 * s}px">
  <h1 style="font-size:${(spec.title.length > 40 ? 70 : 84) * s}px">${esc(spec.title)}</h1>
  <p class="muted" style="font-size:${29 * s}px;line-height:1.45;margin-top:${32 * s}px">${esc(spec.audience)}</p>
</div>
<div class="foot" style="left:${80 * s}px;bottom:${64 * s}px;font-size:${25 * s}px;font-weight:500"><span class="gold">${esc(spec.url)}</span></div>
<div class="paper" style="position:absolute;left:${800 * s}px;top:${84 * s}px;width:${900 * s}px;height:${1100 * s}px;padding:${60 * s}px ${160 * s}px ${60 * s}px ${60 * s}px">
  <h2 style="font-size:${46 * s}px;margin-bottom:${34 * s}px">${esc(spec.sheet.heading)}</h2>${rows(spec, 27 * s)}
  <div class="row" style="display:block;font-size:${25 * s}px;line-height:1.6">${spec.output.map((o) => esc(o)).join('<br>')}</div>
</div>`

const panel = (spec, p, i) => {
  const foot = `<div class="foot" style="left:84px;right:84px;bottom:72px;font-size:28px"><span class="gold">${esc(spec.url)}</span><span class="muted">${i + 1} of ${spec.panels.length}</span></div>`
  if (p.kind === 'cover')
    return `<div style="padding:120px 84px"><h1 style="font-size:116px">${esc(spec.title)}</h1><p class="muted" style="font-size:40px;line-height:1.45;margin-top:48px">${esc(spec.audience)}</p><p style="font-size:40px;line-height:1.45;margin-top:64px;border-top:2px solid rgba(255,255,255,.18);padding-top:48px">${esc(spec.problem)}</p></div>${foot}`
  if (p.kind === 'sheet')
    return `<div class="paper" style="position:absolute;inset:84px 84px 168px;padding:68px"><h2 style="font-size:60px;margin-bottom:44px">${esc(spec.sheet.heading)}</h2>${rows(spec, 37)}<p class="ink" style="position:absolute;left:68px;right:68px;bottom:60px;font-size:29px;line-height:1.45">${esc(spec.evidence)}</p></div>${foot}`
  return `<div style="padding:${p.kind === 'close' ? 380 : 220}px 84px 0"><h1 style="font-size:92px">${esc(p.title)}</h1><p class="muted" style="font-size:46px;line-height:1.5;margin-top:52px">${esc(p.body)}</p></div>${foot}`
}

const browser = await chromium.launch()
await mkdir(OUT, { recursive: true })
const shoot = async (file, w, h, body) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.setContent(`<style>:root{--w:${w}px;--h:${h}px}${css}</style><body>${body}</body>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: file })
  await page.close()
  console.log(`${file} ${w}x${h}`)
}
const files = (await readdir(SPECS)).filter((f) => f.endsWith('.json')).sort()
await Promise.all(
  files.map(async (file) => {
    const spec = JSON.parse(await readFile(path.join(SPECS, file), 'utf8'))
    await shoot(`${OUT}/${spec.id}-cover.png`, 1600, 1000, wide(spec, 1))
    await shoot(`${OUT}/${spec.id}-social.png`, 1200, 630, wide(spec, 0.72))
    if (panelDir) {
      await mkdir(panelDir, { recursive: true })
      for (const [i, p] of spec.panels.entries())
        await shoot(path.join(panelDir, `${spec.id}-${i + 1}.png`), 1080, 1350, panel(spec, p, i))
    }
  }),
)
await browser.close()

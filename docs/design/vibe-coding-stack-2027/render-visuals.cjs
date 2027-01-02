// Draws the article header, mobile crop and social cards from code. No image model is involved.
// Run with the dev server up: node docs/design/vibe-coding-stack-2027/render-visuals.cjs [port]
const { chromium } = require('playwright')
const sharp = require('sharp')
const path = require('path')
const stack = require('../../../data/vibe-coding-stack.json')
const OUT = path.join(__dirname, '../../../public/images/blog/vibe-coding-stack-2027')
const port = process.argv[2] || 3210

// Deterministic noise, so a rerun produces the same picture.
const wave = (seed, t) =>
  Math.sin(t * 2.1 + seed * 1.7) * 0.5 + Math.sin(t * 4.7 + seed * 3.1) * 0.3 + Math.sin(t * 9.3 + seed * 5.3) * 0.2

// Loose lines on the left settle into straight ones as they pass the four stages.
function strands({ W, H, n, gates, cy, spread, x0 = -40 }) {
  const order = [0, 1, 2, 3].map((i) => gates[i])
  const ease = (x) => {
    const t = Math.min(1, Math.max(0, (x - order[0]) / (order[3] - order[0])))
    return 1 - (1 - t) ** 1.7
  }
  let out = ''
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) - 0.5
    const lane = Math.round((k + 0.5) * 4) / 4 - 0.5
    let d = ''
    for (let x = x0; x <= W + 40; x += W / 220) {
      const calm = ease(x)
      const loose = wave(i * 0.37, (x / W) * 7) * spread * 0.95 + k * spread * 0.5
      const tight = k * spread * 0.42
      const split = Math.max(0, Math.min(1, (x - order[2]) / (order[3] - order[2])))
      const s = split * split * (3 - 2 * split)
      const lanes = lane * spread * 1.25 + (k - lane) * spread * 0.16
      const y = cy + loose * (1 - calm) + (tight * (1 - s) + lanes * s) * calm
      d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    }
    out += `<path d="${d}" stroke="url(#g)" stroke-width="${(W / 2400) * (i % 5 === 0 ? 3.2 : 1.5)}" opacity="${i % 5 === 0 ? 0.95 : 0.42}"/>`
  }
  return out
}

function scene({ W, H, gates, cy, spread, n, label, gateH, title }) {
  const gate = gates
    .map(
      (x, i) => `
    <line x1="${x}" x2="${x}" y1="${cy - gateH}" y2="${cy + gateH}" stroke="#fff" stroke-opacity=".55" stroke-width="${W / 900}"/>
    <circle cx="${x}" cy="${cy - gateH}" r="${label * 0.16}" fill="#10b981"/>
    <text x="${x}" y="${cy + gateH + label * 1.45}" text-anchor="middle" font-size="${label}" fill="#fff" font-weight="600" stroke="#0a0a0b" stroke-width="${label * 0.4}" stroke-linejoin="round" paint-order="stroke">${stack.rungs[i].name}</text>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" style="display:block;font-family:var(--font-poppins),Poppins,sans-serif">
  <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset=".3" stop-color="#34d399"/><stop offset=".72" stop-color="#10b981"/><stop offset="1" stop-color="#06b6d4"/></linearGradient>
    <radialGradient id="b"><stop offset="0" stop-color="#10b981" stop-opacity=".16"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#0a0a0b"/>
  <ellipse cx="${W * 0.62}" cy="${cy}" rx="${W * 0.5}" ry="${H * 0.55}" fill="url(#b)"/>
  ${strands({ W, H, n, gates, cy, spread })}${gate}${title || ''}</svg>`
}

const lines = (t, x, y, size, lh) =>
  t.map((s, i) => `<text x="${x}" y="${y + i * lh}" font-size="${size}" font-weight="700" letter-spacing="${-size * 0.025}" fill="#fff">${s}</text>`).join('')

;(async () => {
  const b = await chromium.launch()
  // Page scripts stay off: the site supplies only its Poppins font here.
  const ctx = await b.newContext({ javaScriptEnabled: false })
  const p = await ctx.newPage()
  await p.goto(`http://localhost:${port}/resources/builder-stack`, { waitUntil: 'load' })
  const shot = async (w, h, svg, file, type) => {
    await p.setViewportSize({ width: w, height: h })
    await p.evaluate((s) => { document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:2147483647">${s}</div>` }, svg)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(150)
    const buf = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })
    const img = sharp(buf)
    await (type === 'webp' ? img.webp({ quality: 84 }) : img.png({ palette: true, quality: 90 })).toFile(path.join(OUT, file))
  }
  await shot(2400, 1350, scene({ W: 2400, H: 1350, gates: [470, 1000, 1530, 2060], cy: 610, spread: 560, n: 61, label: 58, gateH: 400 }), 'hero.webp', 'webp')
  await shot(1080, 1350, scene({ W: 1080, H: 1350, gates: [150, 405, 665, 920], cy: 640, spread: 520, n: 45, label: 34, gateH: 400 }), 'hero-mobile.webp', 'webp')
  const og = (t, name) => {
    const size = t.length > 2 ? 62 : 70
    return shot(1200, 630, scene({ W: 1200, H: 630, gates: [215, 475, 735, 995], cy: 430, spread: 165, n: 41, label: 25, gateH: 118,
      title: lines(t, 64, 64 + size * 0.75, size, size * 1.14) + `<text x="1136" y="96" text-anchor="end" font-size="26" font-weight="600" fill="#fff" fill-opacity=".8">frankx.ai</text>` }), name, 'png')
  }
  await og(['The vibe coding stack', 'for 2027, with real prices'], 'og.png')
  const cards = { lovable: 'Lovable', 'replit-agent': 'Replit Agent', v0: 'v0', bolt: 'Bolt', supabase: 'Supabase', codex: 'Codex', 'grok-build-cursor': 'Grok Build', 'stripe-vibe-coded-app': 'Stripe', gstack: 'gstack', 'claude-code': 'Claude Code' }
  for (const [file, name] of Object.entries(cards)) await og([name, 'price, first hour, limits'], `og-${file}.png`)
  await b.close()
})()

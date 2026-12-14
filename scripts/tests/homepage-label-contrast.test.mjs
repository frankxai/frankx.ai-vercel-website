import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'

// #1016: homepage section labels are small (text-xs) accent text at reduced
// opacity on the near-black page. Each one must keep WCAG AA (4.5:1) once its
// opacity is composited onto the page background, so a future "quieter" tweak
// cannot slide back under the line.
const require = createRequire(import.meta.url)
const palette = require('tailwindcss/colors')
const PAGE = '#0a0a0b'
const rgb = (hex) => hex.replace('#', '').match(/../g).map((c) => parseInt(c, 16))
const channel = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
const over = (fg, alpha, bg) => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)))
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }

test('homepage accent labels keep AA contrast on the page background', () => {
  const sources = ['components/home/HomePageElite.tsx', 'components/home/SignalRouteSelector.tsx']
  let checked = 0
  for (const file of sources) {
    const source = readFileSync(file, 'utf8')
    for (const [, className] of source.matchAll(/className="([^"]*\btext-(?:xs|\[1[01]px\])\b[^"]*)"/g)) {
      for (const [token, color, shade, alpha] of className.matchAll(/\btext-([a-z]+)-(\d{3})\/(\d{2})\b/g)) {
        const hex = palette[color]?.[shade]
        if (!hex) continue
        const ratio = contrast(over(rgb(hex), Number(alpha) / 100, rgb(PAGE)), rgb(PAGE))
        assert.ok(ratio >= 4.5, file + ': ' + token + ' measures ' + ratio.toFixed(2) + ':1 on ' + PAGE)
        checked++
      }
    }
  }
  assert.ok(checked >= 4, 'expected to measure the homepage section labels, measured ' + checked)
})

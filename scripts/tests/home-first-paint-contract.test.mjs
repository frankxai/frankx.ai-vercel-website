import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()

describe('Homepage SSR first-paint contract', () => {
  const source = readFileSync(join(ROOT, 'components/home/HomePageElite.tsx'), 'utf8')

  it('never pairs whileInView content blocks with initial={{ opacity: 0 ... }} SSR traps', () => {
    const trapMatches = source.match(/initial=\{\{\s*opacity:\s*0\b[^}]*\}\}/g) || []
    assert.equal(
      trapMatches.length,
      0,
      `Found SSR opacity:0 initial props on HomePageElite sections: ${trapMatches.join(', ')}`
    )
  })

  it('keeps initial={false} guards and preserves FAQ AnimatePresence accordion transitions', () => {
    assert.match(source, /initial=\{false\}/)
    assert.match(source, /initial=\{\{\s*height:\s*0,\s*opacity:\s*0\s*\}\}/)
  })
})

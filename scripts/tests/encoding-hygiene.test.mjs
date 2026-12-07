import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '..', '..')

const MOJIBAKE_MARKERS = ['\u00d4\u00c7\u00f6', '\u00d4\u00e5\u00c6', '\u00d4\u00c7\u00a3', '\u00d4\u00c7\u00d8', '\u252c\u00c0', '\u00e2\u20ac\u201d', '\u00c3\u00a2']

test('AGENTS.md has valid UTF-8 punctuation and zero mojibake or CRLF bloat', () => {
  const raw = readFileSync(path.join(ROOT, 'AGENTS.md'))
  assert.equal(raw.includes(Buffer.from('\r\n')), false, 'AGENTS.md must use LF line endings')
  const text = raw.toString('utf8')
  for (const marker of MOJIBAKE_MARKERS) {
    assert.equal(text.includes(marker), false, `AGENTS.md contains mojibake sequence: ${marker}`)
  }
  assert.ok(text.includes('\u2014'), 'AGENTS.md should retain UTF-8 em-dashes in canonical sections')
})

test('package.json uses pure LF line endings and remains valid JSON', () => {
  const raw = readFileSync(path.join(ROOT, 'package.json'))
  assert.equal(raw.includes(Buffer.from('\r\n')), false, 'package.json must use LF line endings')
  const pkg = JSON.parse(raw.toString('utf8'))
  assert.equal(typeof pkg.scripts?.test, 'string')
})

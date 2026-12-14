import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

// #1140: production builds must not depend on a live Google Fonts response.
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name)
  return statSync(path).isDirectory() ? walk(path) : /\.(tsx?|jsx?|mjs)$/.test(name) ? [path] : []
})

test('no source file loads fonts through next/font/google', () => {
  const offenders = ['app', 'components', 'lib'].flatMap(walk)
    .filter((file) => /from ['"]next\/font\/google['"]/.test(readFileSync(file, 'utf8')))
  assert.deepEqual(offenders, [])
})

test('every self-hosted face points at a pinned, installed @fontsource file', () => {
  const fonts = readFileSync('app/fonts.ts', 'utf8')
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const paths = [...fonts.matchAll(/path: '\.\.\/node_modules\/((@fontsource(?:-variable)?\/[^/]+)\/files\/[^']+\.woff2)'/g)]
  assert.ok(paths.length >= 15, 'expected the full face list, found ' + paths.length)
  for (const [, file, name] of paths) {
    assert.match(deps[name] ?? '', /^\d+\.\d+\.\d+$/, name + ' must be pinned to an exact version')
    assert.ok(existsSync(join('node_modules', file)), 'missing font file ' + file)
  }
})

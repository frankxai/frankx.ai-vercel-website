import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { buildServicesLlmsSection } from '../../lib/services-llms.ts'

const root = new URL('../../', import.meta.url)

test('both assistant indexes list every service page, and each page exists', () => {
  const section = buildServicesLlmsSection('https://example.com')
  for (const path of ['work-with-me', 'workshops', 'coaching', 'pricing', 'contact', 'connect']) {
    assert.ok(section.includes(`(https://example.com/${path})`), path)
    assert.ok(
      ['app', 'app/(landing)'].some((dir) => existsSync(new URL(`${dir}/${path}/page.tsx`, root))),
      `${path} has no page`,
    )
  }
  for (const route of ['app/llms.txt/route.ts', 'app/llms-full.txt/route.ts']) {
    assert.ok(readFileSync(new URL(route, root), 'utf8').includes('${buildServicesLlmsSection(SITE_URL)}'), route)
  }
})

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { partnerWorkflows } from '../../lib/affiliates/partner-workflows.ts'

const now = new Date('2026-12-15T12:00:00Z')
const issued = {
  tool: 'Apify', status: 'active', hasProgram: true, useHop: true,
  verifiedOn: '2026-11-17', checkedOn: '2026-11-17', evidence: 'first-party',
  ourLink: 'https://www.apify.com?fpr=fixture',
}

test('only an eligible Apify placement uses a disclosed hop', () => {
  const links = partnerWorkflows([issued, { ...issued, tool: 'ElevenLabs' }], now)
  assert.equal(links.length, 5)
  assert.deepEqual(links.filter(l => l.sponsored).map(l => l.href), ['/go/apify'])
  assert.deepEqual(links.filter(l => !l.sponsored).map(l => l.href), [
    'https://elevenlabs.io', 'https://openart.ai', 'https://higgsfield.ai', 'https://portal.nousresearch.com',
  ])
  assert.doesNotMatch(JSON.stringify(links), /fixture|ourLink|fpr=/)
})

test('old, missing, unverified or ambiguous records fail to official links', () => {
  for (const programs of [[], [issued, issued], ...[
    { checkedOn: '2026-10-10' }, { verifiedOn: undefined }, { checkedOn: undefined },
    { evidence: 'vendor-claim' }, { status: 'paused' }, { useHop: false },
    { ourLink: 'https://example.com' }, { ourLink: null }, { ourLink: 'https://apify.com' },
  ].map(change => [{ ...issued, ...change }])]) {
    const links = partnerWorkflows(programs, now)
    assert.equal(links.some(l => l.sponsored), false)
    assert.equal(links[0].href, 'https://apify.com')
  }
})

test('all three surfaces use the same server component and disclose before the click', () => {
  const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
  for (const path of ['app/partners/page.tsx', 'app/affiliates/layout.tsx', 'app/stack/page.tsx']) {
    assert.match(read(path), /<PartnerWorkflows \/>/)
  }
  const component = read('components/affiliates/PartnerWorkflows.tsx')
  assert.match(component, /I may earn a commission[^]*href=\{link.href\}/)
  assert.match(component, /rel=\{link.sponsored \? 'sponsored noopener'/)
  assert.doesNotMatch(read('app/affiliates/page.tsx'), /rating: 5|verified: true/)
})

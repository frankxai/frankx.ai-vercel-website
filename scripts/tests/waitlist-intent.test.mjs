import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const repoFile = (path) => new URL(`../../${path}`, import.meta.url)

// Execute the actual TSX modules. Only framework hooks and external effects are
// replaced; the page's routing and the form's request construction run unchanged.
function loadModule(path, imports = {}, fetch = () => assert.fail('unexpected network request')) {
  const source = readFileSync(repoFile(path), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  })
  const module = { exports: {} }
  const localRequire = (id) => Object.hasOwn(imports, id) ? imports[id] : require(id)
  new Function('require', 'module', 'exports', 'fetch', outputText)(
    localRequire, module, module.exports, fetch,
  )
  return module.exports
}

function findElement(node, predicate) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate)
      if (found) return found
    }
  } else if (node && typeof node === 'object') {
    if (predicate(node)) return node
    return findElement(node.props?.children, predicate)
  }
}

function pageText(node) {
  if (Array.isArray(node)) return node.map(pageText).join(' ')
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (node && typeof node === 'object') return pageText(node.props?.children)
  return ''
}

async function submitWaitlist(intent, source) {
  const state = []
  let hookIndex = 0
  const requests = []
  const { EmailSignup } = loadModule('components/email-signup.tsx', {
    react: {
      useId: () => 'test-id',
      useState: (initial) => {
        const index = hookIndex++
        if (!(index in state)) state[index] = initial
        return [state[index], (value) => { state[index] = value }]
      },
    },
    'next/link': { default: 'a' },
    'next/navigation': { useRouter: () => ({}) },
    '@/lib/analytics': { trackEvent() {} },
    '@/lib/track': { trackWaitlistJoin() {} },
    '@/lib/utils': { cn: (...values) => values.filter(Boolean).join(' ') },
    '@/lib/diagnostic/demand': loadModule('lib/diagnostic/demand.ts'),
    '@/lib/intake-spam-check': loadModule('lib/intake-spam-check.ts'),
  }, async (url, options) => {
    requests.push({ url, method: options.method, body: JSON.parse(options.body) })
    return { ok: true, json: async () => ({ success: true }) }
  })
  const { default: WaitlistPage } = loadModule('app/waitlist/page.tsx', {
    '@/components/email-signup': { EmailSignup },
    '@/lib/diagnostic/waitlist-intents': loadModule('lib/diagnostic/waitlist-intents.ts'),
    '@/lib/waitlist-sources': loadModule('lib/waitlist-sources.ts', {
      '@/lib/diagnostic/waitlist-intents': loadModule('lib/diagnostic/waitlist-intents.ts'),
    }),
    '@/lib/seo': { createMetadata: (value) => value },
  })
  const page = await WaitlistPage({ searchParams: Promise.resolve({ intent, source }) })
  const signup = findElement(page, (element) => element.type === EmailSignup)
  assert.ok(signup, 'the route must render the existing signup form')
  const renderSignup = () => {
    hookIndex = 0
    return EmailSignup(signup.props)
  }
  const email = findElement(renderSignup(), (element) => element.type === 'input' && element.props.type === 'email')
  email.props.onChange({ target: { value: 'unit-test@example.invalid' } })
  const form = findElement(renderSignup(), (element) => element.type === 'form')
  await form.props.onSubmit({ preventDefault() {} })
  assert.equal(requests.length, 1)
  assert.equal(requests[0].url, '/api/subscribe')
  assert.equal(requests[0].method, 'POST')
  const answerDemand = async () => {
    const roleButton = findElement(renderSignup(), (element) => element.type === 'button' && typeof element.props.onClick === 'function')
    roleButton.props.onClick()
    const forms = []
    findElement(renderSignup(), (element) => { if (element.type === 'form') forms.push(element); return false })
    await forms.at(-1).props.onSubmit({ preventDefault() {} })
    return requests.at(-1)
  }
  return { page, props: signup.props, body: requests[0].body, answerDemand }
}

for (const [intent, label] of [['bv-kit', 'Creator BV Kit'], ['prompt-vault', 'Prompt Vault']]) {
  test(`${intent} reaches the signup request with its product identity and launch list`, async () => {
    const { props, body } = await submitWaitlist(`  ${intent}  `)
    assert.equal(props.intentLabel, label)
    assert.equal(body.intent, intent)
    assert.equal(body.listType, 'premium-packs')
    assert.equal(body.source, '/waitlist')
  })
}

test('legacy waitlist entry points preserve their current list routing', async () => {
  for (const intent of ['course-creator-business-systems']) {
    const { body } = await submitWaitlist(intent)
    assert.equal(body.intent, intent)
    assert.equal(body.listType, 'courses-waitlist')
  }
})

test('creative-ai-toolkit launch-list CTA files the signup under its own list, not the generic waitlist', async () => {
  const { props, body } = await submitWaitlist('creative-ai-toolkit')
  assert.equal(props.intentLabel, 'Creative AI Toolkit')
  assert.equal(body.intent, 'creative-ai-toolkit')
  assert.equal(body.listType, 'premium-packs')
  assert.equal(body.source, '/waitlist')
})

for (const intent of ['creative-ai-toolkit', 'creation-chronicles']) {
  test(`${intent} gets a per-product waitlist that asks the demand questions`, async () => {
    const { props, body } = await submitWaitlist(intent)
    assert.equal(props.askDemand, true)
    assert.equal(props.intent, intent)
    assert.equal(body.intent, intent)
    assert.equal(body.source, '/waitlist')
  })

  test(`${intent} demand answers keep the list the signup was written to`, async () => {
    const { body, answerDemand } = await submitWaitlist(intent)
    const demand = await answerDemand()
    assert.equal(demand.url, '/api/demand')
    assert.equal(demand.body.intent, intent)
    assert.equal(demand.body.listType, body.listType)
  })
}

test('missing, repeated, or unsafe intents cannot become product attribution', async () => {
  for (const intent of [undefined, ['bv-kit', 'prompt-vault'], '../bv-kit', '<script>']) {
    const { props, body } = await submitWaitlist(intent)
    assert.equal(props.intentLabel, undefined)
    assert.equal(body.intent, undefined)
    assert.equal(body.listType, 'courses-waitlist')
  }
})

test('creation-chronicles launch-list CTA files the signup under its own list, not the generic waitlist', async () => {
  const { props, body } = await submitWaitlist('creation-chronicles')
  assert.equal(props.intentLabel, 'Creation Chronicles')
  assert.equal(body.intent, 'creation-chronicles')
  assert.equal(body.listType, 'creation-chronicles')
  assert.equal(body.source, '/waitlist')
})

test('a referral source tag rides on the signup as referrer and utm_source', async () => {
  const { body } = await submitWaitlist(undefined, ' Motion-Design-Skills ')
  assert.equal(body.source, '/waitlist?source=motion-design-skills')
  assert.equal(body.utm_source, 'motion-design-skills')
})

test('a skill-repo source tag routes to that repo\'s next paid product', async () => {
  const { props, body } = await submitWaitlist(undefined, 'motion-design-skills')
  assert.equal(body.source, '/waitlist?source=motion-design-skills')
  assert.equal(body.intent, 'visual-creation-loop')
  assert.equal(body.listType, 'premium-packs')
  assert.equal(props.intentLabel, 'Visual Creation Loop')
})

test('unknown but well-formed source tags are recorded without changing list routing', async () => {
  const { body } = await submitWaitlist(undefined, 'Some-Newsletter')
  assert.equal(body.source, '/waitlist?source=some-newsletter')
  assert.equal(body.intent, undefined)
  assert.equal(body.listType, 'courses-waitlist')
})

test('a referral tag keeps the intent routing intact', async () => {
  const { body } = await submitWaitlist('bv-kit', 'motion-design-skills')
  assert.equal(body.intent, 'bv-kit')
  assert.equal(body.listType, 'premium-packs')
  assert.equal(body.utm_source, 'motion-design-skills')
})

test('an explicit intent for another product replaces the skill-repo offer on the page', async () => {
  const { page, props } = await submitWaitlist('bv-kit', 'motion-design-skills')
  const text = pageText(page)
  assert.equal(props.intentLabel, 'Creator BV Kit')
  assert.ok(!text.includes('Visual Creation Loop'), 'the page must not promise the repo product')
  assert.ok(!text.includes('$147'))
  assert.ok(text.includes('Creator BV Kit'), 'the joined product must be visible')
})

test('an explicit intent matching the repo product keeps the skill-repo offer', async () => {
  const { page, body } = await submitWaitlist('visual-creation-loop', 'motion-design-skills')
  assert.equal(body.intent, 'visual-creation-loop')
  assert.ok(pageText(page).includes('$147'))
})

test('source tags that name inherited object keys keep the generic flow', async () => {
  for (const source of ['constructor', 'tostring', 'hasownproperty', 'valueof']) {
    const { page, body } = await submitWaitlist(undefined, source)
    assert.equal(body.source, `/waitlist?source=${source}`)
    assert.equal(body.intent, undefined)
    assert.equal(body.listType, 'courses-waitlist')
    assert.ok(pageText(page).includes('Get launch updates'))
  }
})

test('missing, repeated, or unsafe source tags are dropped, not stored', async () => {
  for (const source of [undefined, ['a', 'b'], '../x', '<script>', 'a'.repeat(80)]) {
    const { body } = await submitWaitlist(undefined, source)
    assert.equal(body.source, '/waitlist')
    assert.equal(body.utm_source, undefined)
  }
})

import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { checkFollowUp, MAX_LENGTH, SAMPLE_DRAFTS, SAMPLE_NOTES, summarise } from '../../lib/resource-studio/commitment-check.ts'
import { findDetails } from '../../lib/resource-studio/details.ts'
import { compareCost, decide, decisionMemo, QUESTIONS, SAMPLE_ANSWERS } from '../../lib/resource-studio/where-to-run.ts'
import { canCheckout, OFFERS, priceLabel, requestHref } from '../../lib/resource-studio/offers.ts'
import { CLAIMS } from '../../lib/resource-studio/experience.ts'
import { EVENT_VALUES, funnelFor, readEvent } from '../../lib/resource-studio/events.ts'
import { headFor, PAGES, retiredRedirect } from '../../lib/resource-studio/routes.ts'
import { contrast, tailwindSource, tokens } from '../../lib/resource-studio/tokens.ts'

const draft = (commitment, message, open = '') =>
  `COMMITMENTS\n${commitment}\n\nOPEN QUESTIONS\n${open}\n\nMESSAGE\n${message}`
const MAYA = '- Owner: Maya | Action: share the demo | Deadline: Friday | Quote: "Maya agreed to share the demo on Friday"'
const LAUNCH = '- Launch date | Quote: "We discussed a May launch. No date was agreed"'

// ---- Commitment check: the acceptance rules written in PR #1492 --------------------------------

test('accepts the draft where Maya owns the demo, Friday is its deadline and the launch stays open', () => {
  const r = checkFollowUp(SAMPLE_NOTES, SAMPLE_DRAFTS.sound.text)
  assert.equal(r.unsupported, 0, JSON.stringify(r.findings.filter((f) => f.level === 'unsupported')))
  assert.equal(r.findings[0].level, 'supported')
  assert.match(summarise(r), /No mismatch found/)
})

test('rejects a draft that promises a May launch, and a deadline nobody gave', () => {
  const r = checkFollowUp(SAMPLE_NOTES, SAMPLE_DRAFTS.invented.text)
  const bad = r.findings.filter((f) => f.level === 'unsupported')
  assert.equal(bad.length, 2)
  assert.match(bad[0].problems.join(' '), /deadline “Monday” is not in the quoted words/)
  assert.match(bad[1].problems.join(' '), /left “May” open/)
})

test('rejects a quote that is not in the notes', () => {
  const r = checkFollowUp(SAMPLE_NOTES, draft('- Owner: Maya | Action: x | Deadline: Friday | Quote: "Maya promised to ship on Friday"', 'Hi.'))
  assert.match(r.findings[0].problems[0], /not in the notes/)
})

test('rejects the wrong owner even when the quote is real', () => {
  const r = checkFollowUp(SAMPLE_NOTES, draft(MAYA.replace('Owner: Maya', 'Owner: Jonas'), 'Hi.'))
  assert.match(r.findings[0].problems[0], /owner “Jonas” is not in the quoted words/)
})

test('a missing owner or deadline must be marked unknown, not left out', () => {
  const r = checkFollowUp(SAMPLE_NOTES, draft('- Action: share the demo | Quote: "Maya agreed to share the demo on Friday"', 'Hi.'))
  assert.match(r.findings[0].problems.join(' '), /No owner given.*No deadline given/)
})

test('a name inside a longer word does not count as support', () => {
  const r = checkFollowUp('The party starts Friday.', draft('- Owner: Art | Action: host | Deadline: Friday | Quote: "The party starts Friday"', 'Hi.'))
  assert.match(r.findings[0].problems[0], /owner “Art”/)
})

test('amounts, dates and numbers in the message must come from the notes', () => {
  const r = checkFollowUp(SAMPLE_NOTES, draft(MAYA, 'The fee is €4,500, due 12 June.', LAUNCH))
  const problems = r.findings.at(-1).problems.join(' ')
  assert.match(problems, /€4,500/)
  assert.match(problems, /June/)
})

test('smart quotes, line breaks and extra spaces in pasted text still match, and the highlight is exact', () => {
  const notes = 'Intro.\n\nMaya  agreed to share\nthe client’s demo on Friday.'
  const r = checkFollowUp(notes, draft("- Owner: Maya | Action: share the client's demo | Deadline: Friday | Quote: “Maya agreed to share the client's demo on Friday.”", 'Hi.'))
  assert.equal(r.findings[0].level, 'supported')
  const { start, end } = r.findings[0].source
  assert.equal(notes.slice(start, end), 'Maya  agreed to share\nthe client’s demo on Friday')
})

test('may as a verb and a thank-you for today are not dates', () => {
  assert.deepEqual(findDetails('May I call you? We may launch.'), [])
  const r = checkFollowUp(SAMPLE_NOTES, draft(MAYA, 'Thanks for today.', LAUNCH))
  assert.equal(r.findings.filter((f) => f.kind === 'message').length, 0)
})

// Cases from two adversarial reviews. A false match is the worst thing this tool can do.
const line = (owner, action, deadline, quote) => `- Owner: ${owner} | Action: ${action} | Deadline: ${deadline} | Quote: "${quote}"`
const MUST_FLAG = [
  ['Maya will send the offer on Friday.',line('Maya','send the offer for €50,000 by 9 May','Friday','Maya will send the offer on Friday'),'Hi.'],
  ['Maya will share the demo on Friday.','None','Peter will build the new website by Friday.'],
  ['Maya will share the demo on Friday.','None','Jonas will share the demo on Friday.'],
  ['Maya will share the demo on Friday. Jonas checks pricing.','None','Jonas checks pricing by Friday.'],
  ['Jonas will NOT send the contract by Friday.',line('Jonas','send the contract','Friday','send the contract by Friday'),'Hi.'],
  ['Jonas will NOT send the contract by Friday.','None','Jonas will send the contract by Friday.'],
  ['Nobody said Maya will send the contract by Friday.',line('Maya','send the contract','Friday','Maya will send the contract by Friday'),'Hi.'],
  ['The fee is €30,000.','None','The fee is €30.'],['The fee is €30 million.','None','The fee is €30.'],['Growth was 1.5%.','None','Growth was 5%.'],['We ship 2026-05-12.','None','We ship on 12.'],
  ['The fee is €30,000 a year.',line('unknown','the fee is €30','unknown','The fee is €30'),'Hi.'],
  ['Maya will send Jonas the contract on Friday.',line('Jonas','send the contract','Friday','Maya will send Jonas the contract on Friday'),'Hi.'],
  ['Maya will send Jonas the contract on Friday.',line('The','send the contract','Friday','Maya will send Jonas the contract on Friday'),'Hi.'],
  ['Maya will send Jonas the contract on Friday.','None','Jonas will send Maya the contract on Friday.'],
  ...['The budget is €5bn.','The call is at 3pm.','It lands on the 5th.','It ships in Q3.','Maya will share the demo EOD.','Maya will share the demo on Fri.','It starts in Jan.','We need fifty seats.','It costs ten thousand euros.','It lands before Christmas.','It lands this week.','Lieferung am Montag.'].map(m=>['Maya will share the demo.','None',m]),
  ['Maya will share the demo.','None','Thanks for your time, I will send the contract today.'],
  ['We discussed a May launch. No date was agreed.','None','We are open for business and launch in May.','- Launch | Quote: "We discussed a May launch. No date was agreed"'],
  ['We discussed a May launch. No date was agreed.','None','We still need to celebrate the May launch.','- Launch | Quote: "We discussed a May launch"'],
  ['We discussed a May launch. No date was agreed.','None','We launch in May.'],
  ['Maya might send the offer on Friday.',line('Maya','send the offer','Friday','Maya might send the offer on Friday'),'Maya will send the offer on Friday.'],
  ['Maya will send the deck Friday and Jonas will send the contract Monday.',line('Maya','send the deck','Monday','Maya will send the deck Friday and Jonas will send the contract Monday'),'Hi.'],
  ['Maya said Jonas will send the contract.',line('Maya','send the contract','unknown','Maya said Jonas will send the contract'),'Hi.'],
  ['Maya will send the contract on Friday. Later: Maya will not send the contract.','None','Maya will send the contract on Friday.'],
  ['Maya will send the contract after Friday.',line('Maya','send the contract','Friday','Maya will send the contract after Friday'),'Hi.'],
  ['Maya will share the demo on 12 May 2026.','None','Maya will share the demo on 12 May 2027.'],
  ['Maya is on leave, Jonas will send the deck by Friday.',line('Maya','send the deck','Friday','Maya is on leave, Jonas will send the deck by Friday'),'Hi.'],
  ['Maya is on leave, Jonas will send the deck by Friday.','None','Maya will send the deck by Friday.'],
  ['Maya will send the deck and Jonas will check the pricing.',line('Jonas','send the deck','unknown','Maya will send the deck and Jonas will check the pricing'),'Hi.'],
  ['Maya will send the deck and Jonas will check the pricing.','None','Jonas will send the deck.'],
  ['maya to send the deck\njonas to check the pricing','None','Jonas will send the deck.'],
  ['Maya will send Jonas the deck on Friday.','None','The deck will be sent by Jonas on Friday.'],
  ['Kickoff 12 June, launch 30 June','None','The launch is on 12 June.'],
  ['The Basic plan costs €300 and the Pro plan costs €900.','None','The Basic plan costs €900.'],
  ['Maya is unlikely to send the deck by Friday.',line('Maya','send the deck','Friday','Maya is unlikely to send the deck by Friday'),'Hi.'],
  ['Maya is unlikely to send the deck by Friday.','None','Maya will send the deck by Friday.'],
  ['Maya will send the deck by Friday, pending legal approval.','None','Maya will send the deck by Friday.'],
  ['Not agreed:\n- Maya to hire a designer','None','Maya will hire a designer.'],
  ['Ideas:\n- Maya to hire a designer','None','Maya will hire a designer.'],
  ['Maya will ask Jonas to send the contract by Friday.',line('Jonas','send the contract','Friday','Maya will ask Jonas to send the contract by Friday'),'Hi.'],
  ['Maya will ask Jonas to send the contract by Friday.','None','Jonas will send the contract by Friday.'],
  ['Maya to send the deck.','None','- Peter: migrate the CRM'],
  ['Maya will send the deck after Friday.','None','Maya will send the deck by Friday.'],
  ['Maya will send the deck Friday.','None','Maya will send the deck next Friday.'],
  ['Maya will reply in a week.','None','Maya will reply in a month.'],
  ['The budget is up to €30,000.','None','The budget is €30,000.'],
  ['Maya will send the internal report.','None','Maya will send the international report.'],
  ['Maya will share the demo on Friday.\nUpdate: the demo moved to Monday.','None','Maya will share the demo on Friday.'],
  ['If legal approves, Maya will send the deck.','None','Maya will send the deck.'],
  ['The contract goes to Maya on Friday.','None','The contract will be sent by Maya on Friday.'],
  ['Send the contract to Maya by Friday.','None','Maya will send the contract by Friday.'],
  ['Maya may send the deck on Friday.','None','Maya will send the deck on Friday.'],
  ['Jonas:\n- send the deck\n\nMaya:\n- check pricing','None','Maya will send the deck.'],
  ['Attendees: Maya, Jonas. Deck due Friday.','None','Maya will send the deck Friday.'],
  ['Refund of €300 for Acme, €900 for Globex.','None','Acme gets €900.'],
  ['We discussed a May launch. No date was agreed.', 'None', 'As discussed, we will launch in May.'],
  ['We discussed a May launch. No date was agreed.', 'None', 'We will launch in May, as discussed.', '- Launch | Quote: "We discussed a May launch"'],
  ['Maya sent the proposal on Friday.', 'None', 'Maya will send the proposal on Friday.'],
  ['Jonas offered to review the contract. Maya said no need.', 'None', 'Jonas will review the contract.'],
  ['Parked ideas\n- Maya to hire a designer', line('Maya', 'hire a designer', 'unknown', 'Maya to hire a designer'), 'Hi.'],
]
const MUST_PASS = [
  ['Maya\n- send the deck by Friday', 'None', 'Maya will send the deck by Friday.'],
  ['Maya sent the proposal on Friday.', 'None', 'Maya sent the proposal on Friday.'],
  ['Maya agreed to share the demo by Friday.',line('Maya','share the demo','by Friday','Maya agreed to share the demo by Friday'),'Maya will share the demo by Friday.'],
  ['Maya agreed to share the demo on Friday.',line('Maya','share the demo','by Friday','Maya agreed to share the demo on Friday'),'1. Maya will share the demo on Friday.'],
  ['Maya agreed to share the demo on Friday.','- **Owner:** Maya | **Action:** share the demo | **Deadline:** Friday | **Quote:** "Maya agreed to share the demo on Friday"','Thanks for today.'],
  ['We discussed a May launch. No date was agreed.','None','We talked about a May launch.','- Launch | Quote: "We discussed a May launch"'],
  ['We discussed a May launch. No date was agreed.','None','The May launch has no agreed date.','- Launch | Quote: "We discussed a May launch"'],
  ['The budget is €30,000.','None','The budget is €30k.'],['The budget is 1,500 EUR.','None','The budget is €1,500.'],
  ['- Maya: send deck by 12 June\n- José to review the über plan by Fri',line('José','review the über plan','Friday','José to review the über plan by Fri'),'José will review the über plan by Friday.'],
  ['Maya and Jonas will send the contract on Friday.',line('Maya and Jonas','send the contract','Friday','Maya and Jonas will send the contract on Friday'),'Maya and Jonas will send the contract on Friday.'],
  ['Maya will share the demo on Friday. Jonas will check the pricing page.','None','Maya will share the demo on Friday and Jonas will check the pricing page.'],
  ['Jonas will not send the contract by Friday.','None','Jonas will not send the contract by Friday.'],
  ['The call is at 15:00.','None','The call is at 3pm.'],
  ['Maya will send the deck by 12 June.',line('Maya','send the deck','12 June','Maya will send the deck by 12 June'),'Maya will send the deck by 12 June.'],
  ['Maya: send deck by Fri',line('Maya','send deck','Fri','Maya: send deck by Fri'),'Maya will send the deck by Friday.'],
  ['Maya will send the Q3 report by Friday.',line('Maya','send the Q3 report','Friday','Maya will send the Q3 report by Friday'),'Maya will send the Q3 report by Friday.'],
  ['Maya to send deck by Friday\nNo decision on pricing',line('Maya','send deck','Friday','Maya to send deck by Friday'),'Maya will send the deck by Friday.'],
  ['Maya to send deck by Friday','None','Hi Jonas,\nHere is what we agreed today:\n- Maya will send the deck by Friday\nBest,\nFrank'],
  ['Maya:\n- send the deck by Friday\n- review pricing',line('Maya','review pricing','unknown','review pricing'),'Maya will send the deck by Friday. Maya will review pricing.'],
  ['Actions:\n- Maya to send the deck','None','Maya will send the deck.'],
  ['We discussed a May launch. No date was agreed.','None','The May launch date is to be confirmed.','- Launch | Quote: "We discussed a May launch"'],
  ['Maya reviews the contract on Monday.',line('Maya','review the contract','Monday','Maya reviews the contract on Monday'),'Maya will review the contract on Monday.'],
  ['Send the contract by Friday (Maya)',line('Maya','send the contract','Friday','Send the contract by Friday (Maya)'),'Hi.'],
  ['Kickoff 12 June, launch 30 June','None','Kickoff is on 12 June. The launch is on 30 June.'],
  ['The Basic plan costs €300 and the Pro plan costs €900.','None','The Basic plan costs €300 and the Pro plan costs €900.'],
  ['The contract will be sent by Maya on Friday.',line('Maya','the contract will be sent','Friday','The contract will be sent by Maya on Friday'),'Maya will send the contract on Friday.'],
]

test('an invented owner, deadline, amount or task never passes', () => {
  for (const [notes, commitment, message, open = 'None'] of MUST_FLAG) {
    const r = checkFollowUp(notes, draft(commitment, message, open))
    assert.ok(r.readable && r.unsupported > 0, `${notes} / ${commitment} / ${message}`)
  }
})

test('an honest draft is not flagged', () => {
  for (const [notes, commitment, message, open = 'None'] of MUST_PASS) {
    const r = checkFollowUp(notes, draft(commitment, message, open))
    assert.ok(r.readable && r.unsupported === 0, `${notes} / ${message} / ${JSON.stringify(r.findings)}`)
  }
})

test('stays fast on the longest text it accepts, and says when text is too long', () => {
  for (const unit of ['.', '1 ', "'", 'Maya and ', 'one ', 'Maya will send the deck on Friday. ', 'MAYA PRESENTED PRICING RESULTS: JONAS WILL SEND IT. ', 'Maya ', 'Maya to send deck by Friday\n']) {
    const text = unit.repeat(Math.floor(MAX_LENGTH / unit.length))
    const from = performance.now()
    checkFollowUp(text, draft(line(text.slice(0, 4000), text.slice(0, 4000), 'x', 'y'), text.slice(0, 11_000)))
    assert.ok(performance.now() - from < 3000, unit)
  }
  assert.match(checkFollowUp('a'.repeat(MAX_LENGTH + 1), 'b').notices[0], /Too long/)
})

test('says what is missing when it cannot read the draft', () => {
  assert.equal(checkFollowUp('', '').readable, false)
  assert.match(checkFollowUp(SAMPLE_NOTES, 'Hi Maya, see you Friday').notices[0], /COMMITMENTS heading/)
})

// ---- Where to run ------------------------------------------------------------------------------

test('personal data that must stay in the EU goes to a hosted API with agreed terms', () => {
  const p = decide(SAMPLE_ANSWERS)
  assert.equal(p.choice, 'hosted-terms')
  assert.equal(Math.round(p.cost.dedicated), 1800 + 12 * 90)
  assert.match(p.costNote, /3\.2 times/)
})

test('restricted data never lands on a hosted API, whatever the other answers', () => {
  for (const boundary of ['anywhere', 'region', 'account', 'hardware'])
    for (const openModel of ['passed', 'untested', 'failed'])
      for (const operator of ['yes', 'no'])
        for (const apiBill of [null, 1, 1e6]) {
          const p = decide({ ...SAMPLE_ANSWERS, data: 'restricted', boundary, openModel, operator, apiBill })
          assert.ok(!['hosted', 'hosted-terms'].includes(p.choice), JSON.stringify({ boundary, openModel, operator, apiBill }))
        }
})

test('every combination either picks an allowed option or says nothing fits', () => {
  const values = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.choices.map((c) => c.value)]))
  let n = 0
  for (const data of values.data)
    for (const boundary of values.boundary)
      for (const openModel of values.openModel)
        for (const operator of values.operator)
          for (const apiBill of [null, 0, 100, 1e5]) {
            const p = decide({ ...SAMPLE_ANSWERS, data, boundary, openModel, operator, apiBill })
            const chosen = p.options.find((o) => o.id === p.choice)
            assert.ok(p.choice === null ? p.options.every((o) => !o.allowed) : chosen.allowed)
            for (const o of p.options) assert.equal(o.allowed, o.blockedBy.length === 0)
            assert.ok(p.next && p.reason && p.costNote)
            assert.doesNotMatch(decisionMemo({ ...SAMPLE_ANSWERS, data, boundary, openModel, operator, apiBill }), /NaN|Infinity|undefined/)
            n += 1
          }
  assert.equal(n, 4 * 4 * 3 * 2 * 4)
})

test('running it yourself wins only when it is allowed and cheaper', () => {
  const own = { ...SAMPLE_ANSWERS, data: 'internal', boundary: 'anywhere', openModel: 'passed', operator: 'yes' }
  assert.equal(decide({ ...own, apiBill: 900 }).choice, 'hosted')
  assert.equal(decide({ ...own, apiBill: 9000 }).choice, 'cloud')
  assert.equal(decide({ ...own, operator: 'no', apiBill: 9000 }).choice, 'hosted')
})

test('advice only names steps that would change the answer', () => {
  const base = { ...SAMPLE_ANSWERS, openModel: 'passed', operator: 'no' }
  assert.doesNotMatch(decide({ ...base, data: 'public', boundary: 'hardware' }).next, /restricted/)
  assert.doesNotMatch(decide({ ...base, data: 'restricted', boundary: 'account' }).next, /remove the restricted/)
  assert.match(decide({ ...base, data: 'restricted', boundary: 'region' }).next, /Name the person.*remove the restricted/)
  assert.match(decide({ ...base, data: 'public', boundary: 'hardware', openModel: 'untested' }).next, /30 real examples.*Name the person/)
})

test('cost wording holds at the edges', () => {
  const note = (patch) => decide({ ...SAMPLE_ANSWERS, operatingHours: 0, ...patch }).costNote
  assert.match(note({ apiBill: 0 }), /zero/)
  assert.match(note({ apiBill: -1 }), /between 0 and 1 billion/)
  assert.match(note({ apiBill: 1e308 }), /between 0 and 1 billion/)
  assert.match(note({ apiBill: 1000, dedicatedQuote: 1040 }), /€40 more/)
  assert.match(note({ apiBill: 1000, dedicatedQuote: 1000 }), /Both cost/)
})

test('no cost comparison is shown until all four amounts are real numbers', () => {
  assert.equal(compareCost({ ...SAMPLE_ANSWERS, hourlyRate: null }), null)
  assert.equal(compareCost({ ...SAMPLE_ANSWERS, apiBill: -5 }), null)
  assert.equal(compareCost({ ...SAMPLE_ANSWERS, apiBill: Number.NaN }), null)
})

// ---- Offers ------------------------------------------------------------------------------------

test('nothing can be bought: no checkout, and an unapproved price is labelled as proposed', () => {
  for (const o of OFFERS) {
    assert.equal(o.checkout, null)
    assert.equal(canCheckout(o), false)
    if (o.price.state === 'proposed') assert.match(priceLabel(o.price), /^Proposed fee/)
    assert.notEqual(o.price.state, 'approved')
  }
  const approval = { by: 'x', on: 'x', record: 'x' }
  assert.equal(canCheckout({ ...OFFERS[0], checkout: { url: 'https://x', approval } }), false)
})

test('the request is an editable draft to Frank and asks for nothing confidential', () => {
  for (const o of OFFERS) {
    const url = new URL(requestHref(o, 'Commitment check'))
    assert.equal(url.pathname, 'frank@frankx.ai')
    const body = decodeURIComponent(url.search.split('body=')[1])
    assert.match(body, /nothing confidential/)
    assert.match(body, /I came from: Commitment check/)
  }
})

// ---- Experience --------------------------------------------------------------------------------

test('every claim has a public source, a check date and a stated limit', () => {
  for (const c of CLAIMS) {
    assert.match(c.source.url, /^https:\/\//)
    assert.match(c.source.checkedOn, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(c.limit.length > 20)
  }
  assert.equal(CLAIMS.find((c) => c.id === 'ai-coe').standing, 'own-account')
})

test('figures without a public source stay out of the studio', () => {
  const files = ['lib/resource-studio', 'components/resource-studio'].flatMap((d) => readdirSync(d).map((f) => `${d}/${f}`))
  const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
  for (const banned of [/110\+/, /40\+/, /12,?000/, /Fortune 500/i, /trusted by/i, /eight.figure/i, /AI Systems Architect/])
    assert.doesNotMatch(text, banned)
})

// ---- Events, routes, tokens --------------------------------------------------------------------

test('events accept only listed values, so pasted text cannot get through', () => {
  assert.ok(readEvent({ name: 'resource_opened', props: { resource: 'where-to-run' } }))
  for (const bad of [
    null,
    'x',
    { name: 'nope', props: {} },
    { name: 'toString', props: {} },
    { name: 'resource_opened', props: {} },
    { name: 'resource_opened', props: { resource: 'Maya agreed to share the demo' } },
    { name: 'resource_opened', props: { resource: 'where-to-run', notes: 'secret' } },
    { name: 'resource_opened', props: ['where-to-run'] },
  ])
    assert.equal(readEvent(bad), null, JSON.stringify(bad))
  assert.equal(Object.keys(EVENT_VALUES).length, 6)
})

test('the funnel counts requests back to the tool they started from', () => {
  const e = (name, props) => readEvent({ name, props })
  const f = funnelFor('where-to-run', [
    e('resource_opened', { resource: 'where-to-run' }),
    e('resource_opened', { resource: 'commitment-check' }),
    e('offer_request_started', { offer: 'private-ai-strategy', from: 'where-to-run' }),
  ])
  assert.deepEqual(f, { opened: 1, used: 0, exported: 0, requested: 1 })
})

test('the experiment is never indexed and never points a canonical at a page that does not exist', () => {
  for (const p of PAGES) {
    assert.deepEqual(headFor(p.id, 'experiment'), { robots: 'noindex, nofollow, noarchive', canonical: null })
    assert.equal(headFor(p.id, 'frankx').canonical, `https://www.frankx.ai${p.canonical}`)
  }
})

test('the live /resources URL is kept, and every retired path redirects to one permanent page', () => {
  assert.equal(PAGES.find((p) => p.id === 'home').canonical, '/resources')
  assert.equal(new Set(PAGES.map((p) => p.canonical)).size, PAGES.length)
  assert.equal(retiredRedirect('/commitment-check/'), 'https://www.frankx.ai/resources/commitment-check')
  assert.equal(retiredRedirect('/'), 'https://www.frankx.ai/resources')
  assert.equal(retiredRedirect('//evil.example'), 'https://www.frankx.ai/resources')
})

test('titles and descriptions fit a search result', () => {
  for (const p of PAGES) {
    assert.ok(p.title.length <= 70, `${p.id} title ${p.title.length}`)
    assert.ok(p.description.length <= 165, `${p.id} description ${p.description.length}`)
  }
})

test('studio colours match tailwind.config.js and pass contrast', () => {
  const { colors } = createRequire(import.meta.url)('../../tailwind.config.js').theme.extend
  for (const [name, path] of Object.entries(tailwindSource))
    assert.equal(tokens[name].toLowerCase(), path.split('.').reduce((o, k) => o[k], colors).toLowerCase(), name)
  for (const bg of ['void', 'space', 'elevated'])
    for (const fg of ['text', 'textSoft', 'textQuiet', 'accent', 'warn'])
      assert.ok(contrast(tokens[fg], tokens[bg]) >= 4.5, `${fg} on ${bg}`)
  assert.ok(contrast(tokens.onAccent, tokens.accent) >= 4.5)
  assert.ok(contrast(tokens.lineStrong, tokens.space) >= 3, 'control borders')
})

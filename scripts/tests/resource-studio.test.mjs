import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { inflateRawSync } from 'node:zlib'

import { checkFollowUp, MAX_LENGTH, SAMPLE_DRAFTS, SAMPLE_NOTES, summarise } from '../../lib/resource-studio/commitment-check.ts'
import { findDetails } from '../../lib/resource-studio/details.ts'
import { compareCost, decide, decisionMemo, QUESTIONS, SAMPLE_ANSWERS } from '../../lib/resource-studio/where-to-run.ts'
import { complete, monthsLabel, payback, PAYBACK_EXAMPLE, paybackSummary, readNumber, verdict, weaker } from '../../lib/resource-studio/payback.ts'
import { OFFER_LIST, packsFor, priceOf, requestMail, WORKBOOKS } from '../../lib/resource-studio/offers.ts'
import { CAREER_LETTER, careerSummary, HORIZON_MONTHS, LETTERS, letterSummary, monthsAt, passMark, readLetter, readyLetter, STARTS } from '../../lib/resource-studio/letter.ts'
import { afterFix, SPRINT, SPRINT_SAMPLE, usableIn } from '../../lib/sessions/sprint.ts'
import { studioOpen } from '../../lib/resource-studio/release.ts'
import { SESSION_OFFERS } from '../../lib/sessions/offers.ts'
import { CLAIMS } from '../../lib/resource-studio/experience.ts'
import { EVENT_VALUES, funnelFor, readEvent } from '../../lib/resource-studio/events.ts'
import { FRANKX_TOOLS, headFor, PAGES, retiredRedirect } from '../../lib/resource-studio/routes.ts'
import { contrast, tailwindSource, tokens, paper } from '../../lib/resource-studio/tokens.ts'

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

test('price, length and address have one source, and no studio file repeats a price', () => {
  for (const o of OFFER_LIST) {
    assert.equal(priceOf(o.key), `€${SESSION_OFFERS[o.key].priceEur} including VAT`)
    assert.equal(PAGES.find((p) => p.id === o.key).canonical, SESSION_OFFERS[o.key].path)
  }
  const text = readdirSync('components/resource-studio').map((f) => readFileSync(`components/resource-studio/${f}`, 'utf8')).join('\n') + readFileSync('lib/resource-studio/offers.ts', 'utf8')
  assert.doesNotMatch(text, /€\s?[23]00\b|2,900/)
  assert.doesNotMatch(text, /stripe|polar\.sh|checkout/i, 'nothing can be bought here')
})

test('the decision letter opens on the founder pack and gives its answer', () => {
  const { letter } = LETTERS[0]
  const pack = JSON.stringify(packsFor('strategy').find((p) => p.id === 'founder-quote-assistant'))
  for (const f of [letter.tasks, letter.minutes, `€${letter.hourly}`, '€15,000', `at ${letter.check} minutes`]) assert.ok(pack.includes(String(f)), String(f))
  const r = readLetter(letter)
  assert.equal(r.mark, 12)
  assert.match(pack, /Fewer than 12 usable drafts/)
  assert.equal(Math.round(monthsAt(letter, 12)), monthsLabel(payback(PAYBACK_EXAMPLE).months).match(/\d+/)[0] * 1)
  assert.match(r.answer, /^Not yet/)
  assert.match(r.next, /Fewer than 12 usable: stop/)
})

test('amounts read the same with an English, Dutch or missing separator', () => {
  for (const text of ['15000', '15,000', '15.000']) assert.equal(readNumber(text, true), 15000, text)
  for (const text of ['1.5', '1,5']) assert.equal(readNumber(text, false), 1.5, text)
  for (const text of ['', ',', '1.2.3']) assert.equal(readNumber(text, false), null, text)
})

test('the pass mark is the first score that pays the price back in time, for every example', () => {
  for (const { letter } of LETTERS) {
    const mark = passMark(letter)
    assert.ok(monthsAt(letter, mark) <= HORIZON_MONTHS)
    const below = monthsAt(letter, mark - 1)
    assert.ok(below === null || below > HORIZON_MONTHS)
  }
  assert.equal(passMark({ ...LETTERS[0].letter, price: 1e6 }), null)
})

test('the letter advises against paying me whenever the numbers do', () => {
  const at = (patch, sprint) => readLetter({ ...LETTERS[0].letter, ...patch }, sprint)
  assert.equal(at({}).suggests, 'session', 'at €15,000 a sprint would add 19 percent')
  assert.equal(at({ price: 30000, tasks: 300 }).suggests, 'sprint')
  assert.equal(at({ price: 30000, tasks: 300 }, false).suggests, 'session', 'no sprint is suggested while it is closed')
  assert.equal(at({ price: 5000 }).suggests, 'session')
  assert.equal(at({ price: 1000 }).suggests, 'free')
  assert.equal(at({ price: 60000 }).suggests, 'free')
  assert.match(at({ price: 60000 }).answer, /^No, at this price/)
  assert.match(at({ usable: 6 }).answer, /^No, on these numbers/)
  assert.equal(at({ usable: 6 }).suggests, 'free')
  assert.match(at({ usable: 11 }).answer, /^Too close to say/)
  assert.match(at({ usable: 18 }).answer, /^Probably/)
})

test('no letter a reader can write breaks the notes', () => {
  for (const tasks of [1, 120, 1e7]) for (const minutes of [0.5, 25, 600]) for (const price of [1, 15000, 1e7]) for (const usable of [0, 1, 12, 20]) for (const check of [0, 8, 900]) {
    const l = { work: ' ', tasks, minutes, hourly: 45, price, usable, check }
    assert.doesNotMatch(JSON.stringify(readLetter(l)) + letterSummary(l), /NaN|Infinity|undefined|null in|  /)
  }
  assert.equal(readyLetter({ ...LETTERS[0].letter, price: null }), false)
  assert.equal(readyLetter({ ...LETTERS[0].letter, usable: 0, check: 0 }), true)
  for (const s of STARTS) for (const hours of [1, 6, 40]) assert.doesNotMatch(careerSummary({ ...CAREER_LETTER, start: s.id, hours }), /NaN|undefined/)
})

test('the sprint example adds up and crosses the pass mark only after the fix', () => {
  const [first, second] = [usableIn(SPRINT_SAMPLE), usableIn(SPRINT_SAMPLE.map(afterFix))]
  const mark = passMark(LETTERS[0].letter)
  assert.equal(SPRINT_SAMPLE.length, SPRINT.cases)
  assert.deepEqual([first, second], [9, 15])
  assert.ok(first < mark && second >= mark)
  assert.ok(monthsAt(LETTERS[0].letter, second) < HORIZON_MONTHS)
})

test('offer headlines say what the reader gets, and stay out of banned territory', () => {
  for (const o of OFFER_LIST) {
    assert.doesNotMatch(o.headline, /[?!]/)
    assert.ok(o.headline.length <= 60)
    assert.ok(o.limits.length >= 3 && o.questions.length >= 2)
    assert.doesNotMatch(JSON.stringify(o), /unlock|elevate|transform|seamless|guarantee[sd]? (?!saving)|limited (time|spots)|only \d+ (left|spots)/i)
  }
})

test('the email draft carries the question and an attached result, and goes to Frank', () => {
  const url = new URL(requestMail('strategy', 'Build or buy?', 'Where to run it: Hosted API', 'Decision sprint'))
  assert.equal(url.pathname, 'frank@frankx.ai')
  const body = decodeURIComponent(url.search.split('body=')[1])
  assert.match(body, /I am asking for: Decision sprint[\s\S]*Build or buy\?[\s\S]*From a FrankX resource:[\s\S]*Hosted API/)
})

// ---- Payback and the free workbooks -------------------------------------------------------------

test('the calculator opens on the founder pack and reaches the same figures', () => {
  const pack = JSON.stringify(packsFor('strategy').find((p) => p.id === 'founder-quote-assistant'))
  const base = payback(PAYBACK_EXAMPLE)
  assert.equal(Math.round(base.money), 630)
  assert.equal(base.months.toFixed(0), '24')
  assert.equal(monthsLabel(payback(weaker(PAYBACK_EXAMPLE)).months), 'Never')
  for (const figure of ['14 hours', '€630', '24 months', 'never pays back']) assert.ok(pack.includes(figure), figure)
  assert.equal(verdict(PAYBACK_EXAMPLE).headline, 'Test it before you sign')
})

test('the payback advice follows the numbers in every direction', () => {
  assert.equal(verdict({ ...PAYBACK_EXAMPLE, check: 30 }).headline, 'Do not build this')
  assert.equal(verdict({ ...PAYBACK_EXAMPLE, running: 2000 }).headline, 'Do not build this')
  assert.equal(verdict({ ...PAYBACK_EXAMPLE, price: 80000 }).headline, 'Do not build this')
  assert.equal(verdict({ ...PAYBACK_EXAMPLE, usable: 80, price: 3000 }).clear, true)
  assert.match(verdict({ ...PAYBACK_EXAMPLE, usable: 0 }).reason, /^Checking/)
  assert.match(verdict({ ...PAYBACK_EXAMPLE, running: 700 }).reason, /^Running/)
  assert.match(verdict({ ...PAYBACK_EXAMPLE, usable: 45, price: 2000 }).reason, /never pays/)
  assert.equal(monthsLabel(null), 'Never')
  assert.equal(monthsLabel(0), 'Under a month')
  assert.match(paybackSummary(PAYBACK_EXAMPLE), /120 tasks a month[\s\S]*Pays back in: 24 months. If weaker: Never/)
  for (const field of ['tasks', 'minutes', 'hourly', 'price', 'usable', 'check', 'running']) assert.equal(complete({ ...PAYBACK_EXAMPLE, [field]: null }), false, field)
  assert.equal(complete({ ...PAYBACK_EXAMPLE, price: 0 }), false)
  assert.equal(complete(PAYBACK_EXAMPLE), true)
})

/** Reads one file from a zip through its central directory. */
function unzip(file, name) {
  const b = readFileSync(file)
  for (let i = b.readUInt32LE(b.lastIndexOf('PK\x05\x06') + 16); b.readUInt32LE(i) === 0x02014b50; ) {
    const [size, n, x, c, at] = [b.readUInt32LE(i + 20), b.readUInt16LE(i + 28), b.readUInt16LE(i + 30), b.readUInt16LE(i + 32), b.readUInt32LE(i + 42)]
    if (b.toString('utf8', i + 46, i + 46 + n) === name) {
      const start = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28)
      return inflateRawSync(b.subarray(start, start + size)).toString('utf8')
    }
    i += 46 + n + x + c
  }
  throw new Error(`${name} is not in ${file}`)
}

test('the workbook holds the calculator’s inputs and the same formulas', () => {
  const sheet = unzip(`public${WORKBOOKS.decision.file}`, 'xl/worksheets/sheet4.xml')
  const cell = (ref, tag) => sheet.match(new RegExp(`<c r="${ref}"[^>]*>.*?<${tag}[^>]*>(.*?)</${tag}>`))?.[1].replaceAll('&quot;', '"')
  const e = PAYBACK_EXAMPLE
  assert.deepEqual(['B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11'].map((r) => Number(cell(r, 'v'))), [e.tasks, e.minutes, e.hourly, e.price, e.running, e.usable / 100, e.check])
  assert.deepEqual([cell('C20', 'f'), cell('C21', 'f')], ['MAX(B10-0.2,0)', 'B11*1.5'])
  assert.equal(cell('B15', 'f'), 'B5*(B10*B6-B11)/60')
  assert.equal(cell('B16', 'f'), 'B15*B7-B9')
  assert.equal(cell('B17', 'f'), 'IF(B16&gt;0,B8/B16,"Never")')
  assert.equal(Math.round(Number(cell('B17', 'v'))), 24, 'the result is stored, so previews show it')
})

test('the free column is really free, and the paid one goes further on every line', () => {
  for (const o of OFFER_LIST) {
    assert.ok(readFileSync(`public${WORKBOOKS[o.workbook].file}`).length > 5000)
    assert.equal(o.leaveWith.length, 3)
    for (const r of o.ladder) assert.ok(r.paid.length > r.free.length, r.part)
  }
})

// ---- Release switch ----------------------------------------------------------------------------

test('production stays as it is until the founder switches the studio on', () => {
  assert.equal(studioOpen({ VERCEL_ENV: 'production', NODE_ENV: 'production' }), false)
  assert.equal(studioOpen({ NODE_ENV: 'production' }), false)
  assert.equal(studioOpen({ VERCEL_ENV: 'production', RESOURCE_STUDIO_OPEN: '1' }), false)
  assert.equal(studioOpen({ VERCEL_ENV: 'production', RESOURCE_STUDIO_OPEN: 'true' }), true)
  assert.match(readFileSync('app/resources/page.tsx', 'utf8'), /if \(!studioOpen\(\)\) return <ResourcesHub \/>/)
  for (const p of ['resources/commitment-check', 'resources/where-to-run', 'advisory/experience'])
    assert.match(readFileSync(`app/${p}/page.tsx`, 'utf8'), /if \(!studioOpen\(\).*\) notFound\(\)\n  return/)
})

test('a closed page keeps its title and description out of the 404 response', () => {
  for (const p of ['advisory', 'mentorship', 'advisory/experience', 'resources/commitment-check', 'resources/where-to-run']) {
    const text = readFileSync(`app/${p}/page.tsx`, 'utf8')
    assert.match(text, /export const generateMetadata = \(\) => studioMetadata\('[a-z-]+', (studioOpen|sessionOffersOpen)\(\)/, p)
    assert.doesNotMatch(text, /export const metadata/, p)
  }
  assert.match(readFileSync('lib/resource-studio/metadata.ts', 'utf8'), /if \(!open\) return \{ title: 'Page not found', description: null, robots: \{ index: false \} \}/)
})

test('the new /resources page keeps every link of the current one', () => {
  const links = (f) => [...readFileSync(f, 'utf8').matchAll(/href(?::|=)\s?["']((?:\/|https:)[^"']+)["']/g)].map((m) => m[1])
  const kept = new Set([...links('components/resource-studio/ResourcesDirectory.tsx'), ...FRANKX_TOOLS.map((t) => t.path)])
  const missing = [...new Set(links('components/resources/ResourcesHub.tsx'))].filter((l) => !kept.has(l))
  assert.deepEqual(missing, [])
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
  assert.ok(readEvent({ name: 'resource_viewed', props: { resource: 'where-to-run' } }))
  for (const bad of [
    null,
    'x',
    { name: 'nope', props: {} },
    { name: 'toString', props: {} },
    { name: 'resource_viewed', props: {} },
    { name: 'resource_viewed', props: { resource: 'Maya agreed to share the demo' } },
    { name: 'resource_viewed', props: { resource: 'where-to-run', notes: 'secret' } },
    { name: 'resource_viewed', props: ['where-to-run'] },
  ])
    assert.equal(readEvent(bad), null, JSON.stringify(bad))
  assert.equal(Object.keys(EVENT_VALUES).length, 10)
})

test('the funnel counts offer visits back to the tool they started from', () => {
  const e = (name, props) => readEvent({ name, props })
  const f = funnelFor('where-to-run', [
    e('resource_viewed', { resource: 'where-to-run' }),
    e('resource_viewed', { resource: 'commitment-check' }),
    e('resource_offer_opened', { offer: 'strategy', resource: 'where-to-run' }),
  ])
  assert.deepEqual(f, { viewed: 1, used: 0, kept: 0, offerOpened: 1 })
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
  for (const bg of ['void', 'space'])
    for (const fg of ['text', 'textSoft', 'textQuiet', 'accent', 'warn'])
      assert.ok(contrast(paper[fg], paper[bg]) >= 4.5, `${fg} on paper ${bg}`)
  assert.ok(contrast(tokens.onAccent, tokens.accent) >= 4.5)
  assert.ok(contrast(tokens.lineStrong, tokens.space) >= 3, 'control borders')
})

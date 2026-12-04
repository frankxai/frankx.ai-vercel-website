import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { audiences, buildCollaborationMessage, challengeBriefs, researchTracks } from '../../content/partnerships/university-collaboration.ts'
import { universityProgrammes } from '../../content/partnerships/university-programmes.ts'
import { enumerateRoutes, hasAppRoute } from '../../lib/route-enumeration.mjs'

test('public collaboration route is discoverable while the meeting proposal remains unlisted', () => {
  assert.equal(hasAppRoute('/partnerships/universities'), true)
  const routes = enumerateRoutes().map(item => item.href)
  assert.ok(routes.includes('/partnerships/universities'))
  assert.ok(!routes.includes('/partnerships/proposal/uva-rec-impact'))
})

test('every audience and challenge produces an attributable inquiry within the intake limit', () => {
  for (const audience of audiences) {
    for (const challenge of challengeBriefs) {
      const message = buildCollaborationMessage(audience.id, 'Mentoring or technical support', challenge.title, 'x'.repeat(3500))
      assert.ok(message.length <= 4000)
      assert.ok(message.includes(`Role: ${audience.label}`))
      assert.ok(message.includes(`Challenge: ${challenge.title}`))
    }
  }
  assert.match(buildCollaborationMessage('student', 'Guest lecture', challengeBriefs[0].title, '  A course question.  '), /\n\nA course question\.$/)
})

test('programme requests preserve fees, campus, dates and the host message within the intake limit', () => {
  for (const programme of universityProgrammes) {
    const format = [programme.name, programme.format, programme.fee].join(' · ')
    const context = ['c'.repeat(100), 't'.repeat(70)].join(' · ')
    const message = buildCollaborationMessage('academic', format, '', context + '\n\n' + 'm'.repeat(3200))
    assert.ok(message.length <= 4000)
    assert.ok(message.includes(format))
    assert.ok(message.includes(context))
    assert.doesNotMatch(message, /Challenge:/)
  }
})

test('proposed studies carry competing explanations, comparison and limits', () => {
  for (const track of researchTracks) {
    assert.equal(track.conditions.length, 3)
    assert.ok(track.hypothesis && track.compare && track.limit && track.output)
    assert.ok(track.measures.length >= 3)
  }
})

test('rendered public page exposes functional intake without personal meeting copy', {skip: !process.env.UNIVERSITY_RENDERED_HTML}, () => {
  const html = fs.readFileSync(process.env.UNIVERSITY_RENDERED_HTML, 'utf8')
  assert.match(html, /rel="canonical" href="https:\/\/www\.frankx\.ai\/partnerships\/universities"/)
  assert.doesNotMatch(html, /name="robots" content="noindex/)
  assert.match(html, /University collaboration inquiry/)
  assert.match(html, /Send inquiry to Frank/)
  assert.match(html, /Printable university host brief/)
  assert.match(html, /What will your university/)
  for (const programme of universityProgrammes) {
    assert.ok(html.includes('?programme=' + programme.id + '#join'))
  }
  assert.doesNotMatch(html, /Let the class|Give the room a decision|Tell me about your class|From €4,500|From €6,500/)
  assert.match(html, /No marketing subscription/)
  assert.match(html, /wider university partnership are proposals until each is agreed in writing/)
  assert.match(html, /Conceptual study design\. No measured results are shown/)
  assert.doesNotMatch(html, /Following the conversation with Erik Boer|mail\.google\.com|agentic-ops\/|x-vercel-protection-bypass/)
})

test('source-check replay removes the response record while retaining independent attendance evidence', async () => {
  const { evidence, rounds, samplePath, teachingKit } = await import('../../app/partnerships/universities/source-check/case.ts')
  assert.ok(enumerateRoutes().some(item => item.href === samplePath))
  assert.deepEqual(rounds.map(round => round.sources), [['REG', 'ATT', 'EXIT'], ['REG', 'ATT']])
  assert.deepEqual(rounds.map(round => round.expected), ['revise', 'request'])
  for (const round of rounds) {
    assert.ok(round.citations.every(id => round.sources.includes(id)))
    assert.ok(teachingKit().includes(round.finding))
  }
  assert.ok(evidence.every(record => teachingKit().includes(record.file)))
})

test('experiences, journeys and technology map to real programmes, guides and assets', async () => {
  const { experiences, journeys, capabilities, library, pendingFees, hero } = await import('../../content/partnerships/university-experience.ts')
  const { standards } = await import('../../content/partnerships/university-routes.ts')
  const programmeIds = universityProgrammes.map(item => item.id)
  const local = href => href.startsWith('#') || href.startsWith('?') || hasAppRoute(href.split('#')[0]) || fs.existsSync(`content${href}.mdx`)
  assert.equal(experiences.length, 5)
  assert.ok(fs.existsSync(`public${hero.image}`))
  for (const item of experiences) {
    assert.ok(fs.existsSync(`public${item.image}`), item.image)
    assert.ok(item.outcomes.length >= 3 && item.projects.length >= 3)
    for (const id of [...item.formats, item.cta.programme]) assert.ok(programmeIds.includes(id), `${item.id}: ${id}`)
    for (const link of item.resources) assert.ok(local(link.href), link.href)
  }
  for (const item of journeys) {
    if (item.programme) assert.ok(programmeIds.includes(item.programme), item.id)
    assert.ok(audiences.some(audience => audience.id === item.audience), item.id)
  }
  for (const tool of capabilities.flatMap(group => group.tools)) {
    if (tool.guide) assert.ok(local(tool.guide.href), tool.guide.href)
    if (tool.logo) assert.ok(fs.existsSync(`public${tool.logo}`), tool.logo)
    assert.equal(new URL(tool.official.href).protocol, 'https:')
    assert.equal(Boolean(tool.referral), tool.relation === 'referral', tool.name)
  }
  for (const link of library.flatMap(shelf => shelf.ours)) assert.ok(local(link.href), link.href)
  for (const item of [...standards, ...library.flatMap(shelf => shelf.outside)]) assert.equal(new URL(item.href).protocol, 'https:')
  const { frontier } = await import('../../content/partnerships/university-experience.ts')
  // A forecast is quoted with its author, date and interest, never stated as FrankX's own fact.
  assert.match(frontier.attribution, /Wang.*Meta.*2026/)
  assert.ok(frontier.interest && /not yet funded, hosted or approved/.test(frontier.lead))
  const { manifesto, keynote, family, charter } = await import('../../content/partnerships/university-experience.ts')
  // The proposition never claims superintelligence exists or that Starlight has it.
  assert.match(manifesto.lead.join(' '), /Nobody has shown that it has arrived, and we do not claim to hold it/)
  assert.equal(manifesto.principles.length, 6)
  assert.ok(programmeIds.includes(keynote.programme) && charter.length === 5)
  for (const item of family) assert.ok(item.href === null || new URL(item.href).protocol === 'https:')
  assert.equal(frontier.scenarios.length, 3)
  assert.equal(frontier.errors.length, 2)
  assert.ok(frontier.questions.length >= 6 && fs.existsSync(`public${frontier.image}`))
  for (const item of frontier.reading) assert.equal(new URL(item.href).protocol, 'https:')
  // Proposed fees stay off the page until Frank approves them.
  for (const pending of pendingFees) {
    assert.equal(universityProgrammes.find(item => item.id === pending.programme).fee, 'Quoted per programme')
  }
})

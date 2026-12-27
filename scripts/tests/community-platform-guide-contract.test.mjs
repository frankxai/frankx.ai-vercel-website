import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = process.cwd()
const contentPath = path.join(root, 'content/guides/community-platform-for-creators.mdx')
const matrixPath = path.join(root, 'public/downloads/community-platform-matrix-2026.csv')
const checklistPath = path.join(
  root,
  'public/downloads/community-platform-vendor-due-diligence-checklist.csv'
)
const blueprintPath = path.join(root, 'public/downloads/starlight-community-os-blueprint.md')
const pagePath = path.join(root, 'app/guides/[slug]/page.tsx')
const componentPath = path.join(
  root,
  'components/guides/community-platform/CommunityPlatformGuidePage.tsx'
)
const atlasPath = path.join(
  root,
  'components/guides/community-platform/CommunityPlatformAtlas.tsx'
)
const aiTopologyPath = path.join(
  root,
  'components/guides/community-platform/AiPermissionTopology.tsx'
)
const measurementPath = path.join(
  root,
  'components/guides/community-platform/CommunityGuideMeasurement.tsx'
)
const aiHelperPath = path.join(root, 'lib/community-platform-ai.ts')
const ogRoutePath = path.join(root, 'app/api/og/route.tsx')

function parseCsv(source) {
  const rows = []
  let row = []
  let value = ''
  let quoted = false

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        value += '"'
        index += 1
      } else if (character === '"') {
        quoted = false
      } else {
        value += character
      }
    } else if (character === '"') {
      quoted = true
    } else if (character === ',') {
      row.push(value)
      value = ''
    } else if (character === '\n') {
      row.push(value.replace(/\r$/, ''))
      rows.push(row)
      row = []
      value = ''
    } else {
      value += character
    }
  }

  if (value || row.length) {
    row.push(value.replace(/\r$/, ''))
    rows.push(row)
  }
  return rows.filter((candidate) => candidate.some(Boolean))
}

test('guide content uses supported metadata and no rejected raster infographics', () => {
  const content = fs.readFileSync(contentPath, 'utf8')

  assert.match(content, /title: "Circle vs Custom Community App: The 2026 Creator Guide"/)
  assert.match(content, /image: "\/api\/og\?variant=community-platforms"/)
  assert.match(content, /community platform with MCP/)
  assert.match(content, /Compare 71 community platforms for creators/)
  assert.match(content, /The architecture that survives a vendor migration/)
  assert.match(content, /The overlooked technical dark horse: Whop/)
  assert.doesNotMatch(content, /^# /m)
  assert.doesNotMatch(content, /\.\/assets\//)
  assert.doesNotMatch(content, /infographic-0[1-4]/)
  assert.doesNotMatch(content, /seoTitle:|canonical:|primaryKeyword:|secondaryKeywords:/)
})

test('platform registry is one valid, dated, source-backed 71-row dataset', () => {
  const rows = parseCsv(fs.readFileSync(matrixPath, 'utf8'))
  const [header, ...platforms] = rows

  assert.equal(header.length, 20)
  assert.equal(platforms.length, 71)
  assert.equal(new Set(platforms.map((row) => row[0])).size, 71)

  for (const [index, row] of platforms.entries()) {
    assert.equal(row.length, 20, `row ${index + 2} must have 20 columns`)
    assert.match(row[18], /^https:\/\//, `${row[0]} must have at least one HTTPS source`)
    assert.ok(
      row[0] === 'Circle' ? row[19] === '2026-12-25' : ['2026-07-27', '2026-07-28'].includes(row[19]),
      `${row[0]} must carry an approved verification date`
    )
  }

  const additions = [
    'Podia',
    'UUKI',
    'Pensil',
    'Locals.com',
    'Mateflow',
    'Aqyl',
    'CommunityXO',
    'ShaunSocial',
    'EZCLUB.APP',
    'Indigo',
    'Bonfire',
  ]
  for (const platformName of additions) {
    const addition = platforms.find((row) => row[0] === platformName)
    assert.ok(addition, `${platformName} must be present`)
    assert.equal(addition[19], '2026-07-28', `${platformName} must carry the new verification date`)
  }

  const circle = platforms.find((row) => row[0] === 'Circle')
  const whop = platforms.find((row) => row[0] === 'Whop')
  const fourthwall = platforms.find((row) => row[0] === 'Fourthwall')
  const beehiiv = platforms.find((row) => row[0] === 'beehiiv Community')
  assert.ok(circle?.[10].includes('Official Circle MCP'))
  assert.ok(whop?.[10].includes('MCP'))
  assert.ok(fourthwall?.[6].includes('not a regular App Store/Google Play app'))
  assert.ok(beehiiv?.[10].includes('Official action-capable beehiiv MCP'))
  const bonfire = platforms.find((row) => row[0] === 'Bonfire')
  assert.ok(bonfire?.[10].startsWith('Vendor-documented hosted MCP'))

  const expectedOfficialMcpPlatforms = [
    'Circle',
    'Discourse',
    'Fourthwall',
    'Gainsight Customer Communities',
    'Higher Logic Vanilla',
    'Hivebrite',
    'Kajabi',
    'Mighty Networks',
    'Nas.com',
    'Slack',
    'Substack',
    'Teachable',
    'Thinkific',
    'Uscreen',
    'Whop',
    'beehiiv Community',
  ].sort((left, right) => left.localeCompare(right))
  const officialMcpPlatforms = platforms
    .filter(
      (row) =>
        row[10].toLowerCase().startsWith('official') &&
        row[10].toLowerCase().includes('mcp')
    )
    .map((row) => row[0])
    .sort((left, right) => left.localeCompare(right))

  assert.deepEqual(officialMcpPlatforms, expectedOfficialMcpPlatforms)
  const duplicateMatrix = path.join(root, 'data/research/community-platform-matrix-2026.csv')
  assert.equal(fs.existsSync(duplicateMatrix), false, 'public download must remain the single source')
})

test('guide ships an actionable diligence checklist and a qualified ownership blueprint', () => {
  const checklist = parseCsv(fs.readFileSync(checklistPath, 'utf8'))
  const blueprint = fs.readFileSync(blueprintPath, 'utf8')

  assert.equal(checklist[0].length, 7)
  assert.equal(checklist.length, 37)
  for (const [index, row] of checklist.entries()) {
    assert.equal(row.length, 7, `checklist row ${index + 1} must have 7 columns`)
  }
  assert.match(blueprint, /Status:\*\* Reference architecture, not a shipped FrankX software product/)
  assert.match(blueprint, /Stable community gateway/)
  assert.match(blueprint, /Governed intelligence/)
  assert.match(blueprint, /Owned data plane/)
  assert.match(blueprint, /An export button is not an exit plan/)
})

test('bespoke route contains four real visual decision modules and the full registry', () => {
  const page = fs.readFileSync(pagePath, 'utf8')
  const component = fs.readFileSync(componentPath, 'utf8')
  const atlas = fs.readFileSync(atlasPath, 'utf8')
  const aiTopology = fs.readFileSync(aiTopologyPath, 'utf8')
  const measurement = fs.readFileSync(measurementPath, 'utf8')
  const aiHelper = fs.readFileSync(aiHelperPath, 'utf8')

  assert.match(page, /guide\.slug === 'community-platform-for-creators'/)
  assert.match(page, /getCommunityPlatforms\(\)/)
  assert.match(component, /id="control-spectrum"/)
  assert.match(component, /<CommunityPlatformAtlas platforms=\{platforms\}/)
  assert.match(component, /<AiPermissionTopology platforms=\{platforms\} \/>/)
  assert.match(component, /id="proof-system"/)
  assert.match(component, /id="full-registry"/)
  assert.match(component, /ResearchReleaseStatus/)
  assert.match(component, /type="ItemList"/)
  assert.match(component, /community-platform-matrix-2026\.csv/)
  assert.match(component, /community-platform-vendor-due-diligence-checklist\.csv/)
  assert.match(component, /starlight-community-os-blueprint\.md/)
  assert.match(component, /community_guide_download/)
  assert.equal((component.match(/prefetch=\{false\}/g) ?? []).length, 4)
  assert.match(atlas, /Official MCP/)
  assert.match(atlas, /No public agent surface/)
  assert.match(atlas, /community_guide_atlas_filter/)
  assert.match(atlas, /community_guide_atlas_search/)
  assert.match(atlas, /community_guide_platform_selected/)
  assert.match(aiTopology, /community_guide_ai_cycle_started/)
  assert.match(aiTopology, /community_guide_ai_cycle_reset/)
  assert.match(measurement, /community_guide_migration_trigger_reached/)
  assert.match(measurement, /community_guide_source_opened/)
  assert.doesNotMatch(atlas, /query_text|search_term/)
  assert.match(aiHelper, /claim\.startsWith\('official'\) && claim\.includes\('mcp'\)/)
  assert.doesNotMatch(aiHelper, /OFFICIAL_MCP_PLATFORMS/)
})

test('bespoke Open Graph route produces a 1200 by 630 social card', () => {
  const route = fs.readFileSync(ogRoutePath, 'utf8')
  assert.match(route, /variant === 'community-platforms'/)
  assert.match(route, /Circle vs Custom/)
  assert.match(route, /71 PLATFORMS/)
  assert.match(route, /Circle Business for the 90-day pilot/)
  assert.match(route, /width: 1200/)
  assert.match(route, /height: 630/)
})

test('Circle disclosure precedes a single sponsored action and keeps evidence links clean', () => {
  const guide = fs.readFileSync(contentPath, 'utf8')
  const shell = fs.readFileSync(componentPath, 'utf8')
  const registry = JSON.parse(fs.readFileSync(path.join(root, 'data/affiliate/programs.json'), 'utf8'))
  const matches = registry.programs.filter(program => program.tool === 'Circle')
  assert.equal(matches.length, 1)
  const [partner] = matches
  assert.equal(new URL(partner.ourLink).origin, 'https://try.circle.so')
  assert.equal(new URL(partner.ourLink).search, '')
  assert.ok(partner.useHop && partner.hasProgram)
  assert.equal(partner.cookieDays, 90)
  assert.ok(shell.includes('Circle pays me') && shell.indexOf('Circle pays me') < shell.indexOf('<h1'))
  assert.match(guide, /Circle pays me a commission[^\n]*href="\/go\/circle" rel="sponsored nofollow noopener"/)
  assert.equal(guide.split('/go/circle').length - 1, 1)
  assert.doesNotMatch(guide, /no disclosed commercial|MCP on Business\+|adds MCP|try\.circle\.so/)
  assert.ok(guide.includes('https://circle.so/pricing') && guide.includes('https://api.circle.so/mcp'))
  assert.doesNotMatch(fs.readFileSync(matrixPath, 'utf8'), /try\.circle\.so|\/go\/circle/)
})

test('the first week and technical guide are discoverable and contain no referral hops', () => {
  const index = fs.readFileSync(path.join(root, 'app/guides/GuidesPageClient.tsx'), 'utf8')
  for (const slug of ['circle-community-onboarding', 'circle-mcp-ai-coach']) {
    assert.ok(index.includes(slug))
    const page = fs.readFileSync(path.join(root, 'content/guides', slug + '.mdx'), 'utf8')
    assert.doesNotMatch(page, /try\.circle\.so|\/go\/circle|mail\.google\.com|partnerstack\.com/)
    assert.ok(page.includes('faqs:') && page.includes('/guides/community-platform-for-creators'))
  }
  const coach = path.join(root, 'public/downloads/community-coach')
  const skill = fs.readFileSync(path.join(coach, 'SKILL.md'), 'utf8')
  const cases = parseCsv(fs.readFileSync(path.join(coach, 'review.csv'), 'utf8'))
  assert.equal(cases.length, 7)
  for (const row of cases.slice(1)) {
    assert.equal(row.length, 9)
    assert.ok(skill.includes(row[2]))
    assert.ok(!skill.includes(row[1]), 'keep the test prompt out of the skill')
  }
})

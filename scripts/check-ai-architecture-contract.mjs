import { access, readFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const sources = JSON.parse(await readFile(new URL('data/ai-architecture/official-sources.json', root), 'utf8'))
const home = await readFile(new URL('components/ai-architecture/OfficialArchitectureAtlas.tsx', root), 'utf8')
const blueprintIndex = await readFile(new URL('app/ai-architecture/blueprints/page.tsx', root), 'utf8')
const legacyShell = await readFile(new URL('components/ai-architecture/AIArchitectureShell.tsx', root), 'utf8')

await Promise.all([
  access(new URL('app/ai-architecture/page.tsx', root)),
  access(new URL('app/ai-architecture/[slug]/page.tsx', root)),
  access(new URL('app/ai-architecture/blueprints/page.tsx', root)),
])

const failures = []
const hub = await readFile(new URL('app/ai-architecture/page.tsx', root), 'utf8')
if (!/const GUIDE_COMMIT = '[a-f0-9]{40}'/.test(hub)) {
  failures.push('working guide needs an immutable full source commit')
}
if (!hub.includes('ai-architect/tree/${GUIDE_COMMIT}/guide') ||
    !hub.includes('ai-architect/blob/${GUIDE_COMMIT}/guide/editorial/review-gates.md') ||
    !hub.includes('2026 working edition (GitHub)') ||
    !hub.includes('Final-book reviews remain open.')) {
  failures.push('working guide must expose canonical source, draft label, and final-review limits')
}
const pillar = await readFile(new URL('components/ai-architecture/pillar/PillarGuide.tsx', root), 'utf8')
for (const unsupported of ['almost all production failure', 'will be cheaper, faster', 'no merge step can adjudicate', '4 August 2026']) {
  if (pillar.includes(unsupported)) failures.push(`unsupported guide assertion returned: ${unsupported}`)
}
if (sources.length < 10) failures.push('official source atlas contains fewer than ten architectures')
if (!sources.every((source) =>
  source.docsUrl &&
  source.docsKind &&
  source.verifiedOn &&
  source.source?.kind &&
  source.source?.label &&
  source.source?.url &&
  Array.isArray(source.flow) &&
  source.flow.length >= 4
)) {
  failures.push('every architecture must include docs, repository, and a four-stage flow')
}
const ids = sources.map((source) => source.id)
if (new Set(ids).size !== ids.length) {
  failures.push('every architecture id must be unique')
}
const DOCS_KINDS = ['documentation', 'reference-architecture', 'architecture-notes']
if (!sources.every((source) => DOCS_KINDS.includes(source.docsKind))) {
  failures.push(`every architecture needs a docsKind from: ${DOCS_KINDS.join(', ')}`)
}
const isCalendarDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
}
if (!sources.every((source) => isCalendarDate(source.verifiedOn))) {
  failures.push('every architecture needs a real verifiedOn calendar date in YYYY-MM-DD format')
}
// The catalog used to be keyed to three named vendors. It is now keyed to the
// execution shape a reference needs, which is the property that decides which
// platforms stay open to you; the vendor is an example of it. These checks keep
// the same guarantee -- the reader is always told where a thing can run -- on
// the axis that does not go stale when a vendor is added.
const RUNTIMES = ['Request-scoped', 'Durable runtime', 'Managed service', 'Either']
if (!sources.every((source) => RUNTIMES.includes(source.runtime))) {
  failures.push(`every architecture needs a runtime from: ${RUNTIMES.join(', ')}`)
}
// 'Either' is not coverage -- it is the absence of a constraint.
if (!['Request-scoped', 'Durable runtime', 'Managed service'].every((shape) =>
  sources.some((source) => source.runtime === shape)
)) {
  failures.push('catalog must cover all three real runtime shapes, not only "Either"')
}
// The atlas derives its filter buttons from these values, so a typo does not
// fail loudly -- it ships as a selectable plane with one architecture behind it.
// Membership, not truthiness, is what makes the declaration meaningful.
// These are the seven planes the field guide, the blog post, the diagrams and
// the ai-architect-review skill all use. The atlas used to carry a second,
// different set of seven under the same word, so a reader picked a plane at the
// top of the page and then read a different plane vocabulary below it (#515).
// One vocabulary now, and this list is what keeps it that way.
const PLANES = [
  'Experience',
  'Observability',
  'Evaluation',
  'Orchestration',
  'Tool surface',
  'Context and retrieval',
  'Model access',
]
// A hardcoded list would only record today's answer. The field guide's own
// referenceStack is the source the page renders, so the list above is checked
// against it: rename a plane there and this fails until the atlas is remapped,
// which is the divergence #515 was.
const guideData = await readFile(new URL('components/ai-architecture/pillar/guide-data.ts', root), 'utf8')
const stackStart = guideData.indexOf('referenceStack')
const stackEnd = guideData.indexOf('\nexport ', stackStart + 'referenceStack'.length)
const stackSegment = guideData.slice(stackStart, stackEnd === -1 ? guideData.length : stackEnd)
const guidePlanes = [...stackSegment.matchAll(/^\s{4}name:\s*'([^']+)'/gm)].map((match) => match[1])
if (guidePlanes.length !== PLANES.length || guidePlanes.some((name, index) => name !== PLANES[index])) {
  failures.push(
    `plane vocabulary drifted from the field guide — guide has [${guidePlanes.join(', ')}], contract has [${PLANES.join(', ')}]`,
  )
}

const unknownPlanes = [...new Set(
  sources.map((source) => source.layer).filter((layer) => !PLANES.includes(layer)),
)]
if (unknownPlanes.length) {
  failures.push(`unknown plane(s): ${unknownPlanes.join(', ')} -- must be one of: ${PLANES.join(', ')}`)
}
const catalogPlanes = [...new Set(sources.map((source) => source.layer))]
if (
  catalogPlanes.length !== PLANES.length ||
  catalogPlanes.some((plane, index) => plane !== PLANES[index])
) {
  failures.push(
    `catalog filter order drifted — catalog has [${catalogPlanes.join(', ')}], expected [${PLANES.join(', ')}]`,
  )
}
// The atlas is meant to be a complete map, so every plane needs an architecture
// standing in it. A plane with no entry is a gap the reader cannot see.
const emptyPlanes = PLANES.filter((plane) => !sources.some((source) => source.layer === plane))
if (emptyPlanes.length) {
  failures.push(`plane(s) with no architecture: ${emptyPlanes.join(', ')}`)
}
// The page is meant to read as cross-platform. Naming only the three internal
// deployment targets is the regression this guards against.
const PLATFORMS = ['Vercel', 'Cloudflare', 'AWS', 'Google Cloud', 'Azure', 'Railway', 'Fly.io', 'Modal']
if (PLATFORMS.filter((name) => home.includes(name)).length < 6) {
  failures.push('atlas must present platforms broadly, not just the internal three')
}
if (!home.includes('Each entry shows when its documentation and source links were last')) {
  failures.push('visible per-entry link-verification statement missing')
}
if (!home.includes('source.verifiedOn') || !home.includes('DOCS_LABEL[source.docsKind]')) {
  failures.push('atlas must render each source verification date and controlled documentation label')
}
if (home.includes('Working repository')) failures.push('generic repository label remains')
if (blueprintIndex.includes('/blueprint/') || legacyShell.includes('/blueprint/')) failures.push('legacy broken /blueprint route remains')
if (!blueprintIndex.includes('/ai-architecture/${blueprint.slug}') || !legacyShell.includes('/ai-architecture/${blueprint.slug}')) {
  failures.push('canonical blueprint route is missing')
}

// The browser review (ReviewRunner) and the skill's Interview mode define the
// same four questions twice, by design — one is TSX, one is markdown a coding
// agent reads. Nothing structural ties them together, so this pins them:
// punctuation-insensitive matching, because curly and straight apostrophes
// differ between the two files on purpose.
// The questions live beside the component, because the result email repeats them.
const runner = await readFile(new URL('lib/ai-architect/decisions.ts', root), 'utf8')
const skill = await readFile(new URL('public/skills/ai-architect-review/SKILL.md', root), 'utf8')
const canon = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '')
const runnerCanon = canon(runner)
const skillCanon = canon(skill)
const INTERVIEW_QUESTIONS = [
  "How many modules import a model provider's SDK?",
  "Where does the loop's exit condition live?",
  'Can you point to the line where retrieved text becomes labelled data?',
  "Do you know your longest production run and your platform's ceiling?",
]
for (const question of INTERVIEW_QUESTIONS) {
  const needle = canon(question)
  if (!runnerCanon.includes(needle)) failures.push(`review runner dropped an interview question: ${question}`)
  if (!skillCanon.includes(needle)) failures.push(`skill dropped an interview question: ${question}`)
}
if (!runner.includes("['trust', 'run', 'loop', 'model']")) {
  failures.push('review runner fix-first priority changed — update the skill Interview mode to match')
}
if (!skillCanon.includes(canon('trust boundary, then long-run home, then orchestration shape, then model seam'))) {
  failures.push('skill fix-first priority changed — update the review runner to match')
}
// The MADE/OPEN semantics are pinned by anchor phrases that appear in both the
// runner's options and the skill's Interview mode table. Changing what earns a
// verdict on either side means touching one of these, which fails here until
// the other side is updated to match.
const MAPPING_ANCHORS = [
  'exactly one', // model MADE
  'more than one', // model OPEN
  'counter, budget, or state machine', // loop MADE
  'in the prompt', // loop OPEN
  'side effects are gated', // trust MADE
  'not traced', // trust OPEN
  'ceiling is higher', // run MADE
  'close or lower', // run OPEN
]
// The skill is the third place the seven planes are written down, and it is the
// copy that travels into other people's repositories. If it drifts from the
// guide, a reader gets one vocabulary on the page and another in their agent.
// Read the Step 2 plane-walk table specifically. Two earlier versions of this
// check were too loose to fail: searching the whole document passes on the
// frontmatter alone, and matching any two-digit table row passes if the seven
// rows are moved under an unrelated heading. Bound to the section, then require
// the table's own header before trusting any row.
const step2Start = skill.indexOf('## Step 2')
const step2End = skill.indexOf('\n## ', step2Start + 1)
const planeWalk =
  step2Start === -1 ? '' : skill.slice(step2Start, step2End === -1 ? skill.length : step2End)
const PLANE_TABLE_HEADER = '| # | Plane | Owns | The boundary below it |'
if (!planeWalk.includes(PLANE_TABLE_HEADER)) {
  failures.push(
    'skill Step 2 plane-walk table is missing or renamed — its header row must read exactly ' +
      `"${PLANE_TABLE_HEADER}", or this parity check silently has nothing to compare`,
  )
}
const skillPlanes = [...planeWalk.matchAll(/^\|\s*\d{2}\s*\|\s*([^|]+?)\s*\|/gm)].map((match) => match[1])
if (skillPlanes.length !== PLANES.length || skillPlanes.some((name, index) => name !== PLANES[index])) {
  failures.push(
    `skill plane walk drifted — skill has [${skillPlanes.join(', ')}], field guide has [${PLANES.join(', ')}]`,
  )
}

for (const anchor of MAPPING_ANCHORS) {
  const needle = canon(anchor)
  if (!runnerCanon.includes(needle)) failures.push(`review runner verdict mapping changed — anchor missing: "${anchor}"`)
  if (!skillCanon.includes(needle)) failures.push(`skill verdict mapping changed — anchor missing: "${anchor}"`)
}

if (failures.length) {
  console.error(JSON.stringify({ status: 'fail', failures }, null, 2))
  process.exit(1)
}

console.log(JSON.stringify({
  status: 'pass',
  architectures: sources.length,
  planes: [...new Set(sources.map((source) => source.layer))],
  runtimeShapes: [...new Set(sources.map((source) => source.runtime))],
}, null, 2))

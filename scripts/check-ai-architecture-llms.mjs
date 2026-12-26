#!/usr/bin/env node
/**
 * Build-time assertion for the /ai-architecture block of /llms.txt.
 *
 * Runs in `prebuild` (before `next build`) and in `test:ai-architecture`, so a
 * missing or duplicated route fails the build and CI instead of shipping.
 *
 * The route set is enumerated from the filesystem, never from a list in this
 * file:
 *   - every `page.tsx` under `app/ai-architecture` (route groups collapsed,
 *     dynamic segments skipped) gives the fixed routes;
 *   - the `[slug]` segment is expanded from data/ai-architecture/prototypes.json,
 *     the same registry `generateStaticParams` in
 *     app/ai-architecture/[slug]/page.tsx reads — so a blueprint with no
 *     registry entry, or a registry entry with no page, is visible here.
 *
 * Three ways this fails:
 *   1. a route exists on disk and the emitted block does not list it;
 *   2. the block lists a route that has no page on disk;
 *   3. a route is emitted twice (the defect this file was added for: the hub was
 *      listed under two labels in two sections).
 *
 * Check 3 needs the whole document, not just the generated block, so the script
 * also proves the block is the document's only source of /ai-architecture links:
 * route.ts must not contain a literal /ai-architecture target outside its import.
 * That guard is what makes checking the block equivalent to checking /llms.txt.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  AI_ARCHITECTURE_HREF,
  assertAiArchitectureLlmsCoverage,
  buildAiArchitectureLlmsSection,
} from '../lib/ai-architecture-llms.mjs'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const AI_ARCHITECTURE_DIR = path.join(ROOT, 'app', 'ai-architecture')
const PROTOTYPE_REGISTRY = path.join(ROOT, 'data', 'ai-architecture', 'prototypes.json')
const DETAIL_PAGE = path.join(AI_ARCHITECTURE_DIR, '[slug]', 'page.tsx')
const LLMS_ROUTE = path.join(ROOT, 'app', 'llms.txt', 'route.ts')

// Only used to render the block and re-parse it in the same pass, so the real
// site origin is irrelevant here; it never has to match lib/seo.ts.
const PROBE_ORIGIN = 'https://www.frankx.ai'

const failures = []

/** Walk app/ai-architecture for page.tsx files, returning site-relative routes. */
function enumerateFixedRoutes(dir = AI_ARCHITECTURE_DIR, segments = ['ai-architecture']) {
  const routes = []
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return routes
  }
  if (entries.some((entry) => entry.isFile() && entry.name === 'page.tsx')) {
    routes.push(`/${segments.join('/')}`)
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const name = entry.name
    if (name.startsWith('_') || name.startsWith('.')) continue
    if (name.startsWith('(') && name.endsWith(')')) {
      routes.push(...enumerateFixedRoutes(path.join(dir, name), segments))
      continue
    }
    if (name.startsWith('@')) continue
    // Dynamic segments are expanded from their registry below, not here.
    if (name.startsWith('[') && name.endsWith(']')) continue
    routes.push(...enumerateFixedRoutes(path.join(dir, name), [...segments, name]))
  }
  return routes
}

let blueprints = []
try {
  blueprints = JSON.parse(fs.readFileSync(PROTOTYPE_REGISTRY, 'utf8'))
} catch (error) {
  failures.push(`cannot read ${path.relative(ROOT, PROTOTYPE_REGISTRY)}: ${error.message}`)
}
if (!Array.isArray(blueprints) || blueprints.length === 0) {
  failures.push('blueprint registry is empty, so the [slug] family cannot be enumerated')
}

// The registry is only authoritative because the page reads the same file. If
// that import or its generateStaticParams changes shape, this enumeration stops
// describing the live route and every check below becomes decorative.
let detailSource = ''
try {
  detailSource = fs.readFileSync(DETAIL_PAGE, 'utf8')
} catch (error) {
  failures.push(`cannot read app/ai-architecture/[slug]/page.tsx: ${error.message}`)
}
if (detailSource && !detailSource.includes("from '@/data/ai-architecture/prototypes.json'")) {
  failures.push(
    'app/ai-architecture/[slug]/page.tsx no longer reads data/ai-architecture/prototypes.json — ' +
      'the blueprint enumeration in this check would not describe the real [slug] routes',
  )
}
if (detailSource && !/generateStaticParams[\s\S]{0,200}?\.map\(\(b\) => \(\{ slug: b\.slug \}\)\)/.test(detailSource)) {
  failures.push(
    'app/ai-architecture/[slug]/page.tsx generateStaticParams no longer maps every registry slug — ' +
      'routes listed in llms.txt would not all be prerendered',
  )
}

const fixedRoutes = enumerateFixedRoutes()
const blueprintRoutes = blueprints
  .filter((blueprint) => blueprint?.slug)
  .map((blueprint) => `${AI_ARCHITECTURE_HREF}/${blueprint.slug}`)

const CASE_STUDY_SPECS_DIR = path.join(ROOT, 'public', 'data', 'ai-architecture', 'case-studies')
let caseStudies = []
try {
  caseStudies = fs
    .readdirSync(CASE_STUDY_SPECS_DIR)
    .filter((file) => file.endsWith('.spec.json'))
    .sort()
    .map((file) => JSON.parse(fs.readFileSync(path.join(CASE_STUDY_SPECS_DIR, file), 'utf8')))
} catch (error) {
  failures.push(`cannot read case study specs from ${path.relative(ROOT, CASE_STUDY_SPECS_DIR)}: ${error.message}`)
}
const caseStudyRoutes = caseStudies
  .filter((study) => study?.slug)
  .map((study) => `${AI_ARCHITECTURE_HREF}/case-studies/${study.slug}`)

if (new Set(fixedRoutes).size !== fixedRoutes.length) {
  failures.push('the filesystem produced duplicate fixed routes — check for route groups that shadow')
}

// Routes on disk are the authority; the rendered block is compared against it.
// Both directions are checked inside the assertion, so a route that exists but
// is unlisted, a link to a route that is gone, and a repeated route all fail.
const diskRoutes = [...new Set([...fixedRoutes, ...blueprintRoutes, ...caseStudyRoutes])].sort()
const section = buildAiArchitectureLlmsSection({ siteUrl: PROBE_ORIGIN, blueprints, caseStudies })
try {
  assertAiArchitectureLlmsCoverage({ content: section, siteUrl: PROBE_ORIGIN, routes: diskRoutes })
} catch (error) {
  failures.push(error.message.replace(/^\[ai-architecture-llms\]\s*/, ''))
}

// The whole-document guard: if route.ts keeps a literal /ai-architecture target,
// the block is no longer the only place those links come from and the duplicate
// check above stops covering /llms.txt.
let routeSource = ''
try {
  routeSource = fs.readFileSync(LLMS_ROUTE, 'utf8')
} catch (error) {
  failures.push(`cannot read app/llms.txt/route.ts: ${error.message}`)
}
if (routeSource) {
  if (!routeSource.includes('buildAiArchitectureLlmsSection(')) {
    failures.push(
      'app/llms.txt/route.ts does not call buildAiArchitectureLlmsSection — the emitted block ' +
        'would not be the one this check verified',
    )
  }
  const literalHrefs = routeSource
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !line.startsWith('import ') && !line.startsWith('//') && !line.startsWith('*'))
    .filter(
      (line) =>
        line.includes(`\${SITE_URL}${AI_ARCHITECTURE_HREF}`) ||
        line.includes(`](${AI_ARCHITECTURE_HREF}`) ||
        /\]\(https?:\/\/[^)]*\/ai-architecture/.test(line),
    )
  if (literalHrefs.length) {
    failures.push(
      `app/llms.txt/route.ts still hardcodes ${AI_ARCHITECTURE_HREF} target(s), which can duplicate ` +
        `the generated block:\n    ${literalHrefs.map((line) => line.trim()).join('\n    ')}`,
    )
  }
}

if (failures.length) {
  console.error(
    JSON.stringify(
      {
        status: 'fail',
        check: 'ai-architecture-llms',
        failures,
        routesOnDisk: diskRoutes,
      },
      null,
      2,
    ),
  )
  process.exit(1)
}

console.log(
  JSON.stringify(
    {
      status: 'pass',
      check: 'ai-architecture-llms',
      fixedRoutes: fixedRoutes.length,
      blueprintRoutes: blueprintRoutes.length,
      routesEmitted: diskRoutes.length,
      duplicates: 0,
    },
    null,
    2,
  ),
)

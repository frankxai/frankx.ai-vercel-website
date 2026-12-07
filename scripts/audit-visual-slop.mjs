#!/usr/bin/env node
/**
 * Executable visual and editorial anti-slop gate for shared FrankX visual primitives.
 */
import fs from 'node:fs'
import path from 'node:path'

export const FRANKX_VISUAL_TARGETS = [
  'components/visual/PartnerVideoFacade.tsx',
  'components/visual/InteractiveArchitectureFlow.tsx',
  'components/visual/PartnerLogoRail.tsx',
  'components/visual/DamMedia.tsx',
]

const RULES = [
  {
    layer: 'Layer 1 · Placeholder Gate',
    pattern: /\b(DPIPlaceholder|TODO_PLACEHOLDER)\b/g,
    message: 'Placeholder component must not ship inside visual primitives',
  },
  {
    layer: 'Layer 2 · Initial Hidden Hydration Trap',
    pattern: /\bopacity-0\b/g,
    message: 'Avoid initial opacity-0 mount classes that leave SSR content invisible',
  },
  {
    layer: 'Layer 3 · CREATOR.md Editorial Bans',
    pattern:
      /\b(the infrastructure already exists|a sovereign agent fleet|this is not presentationware|unlock your potential|game-changer|revolutionize your)\b/gi,
    message: 'CREATOR.md banned phrase detected in visual component copy',
  },
]

export function scanSourceForVisualSlop(filePath, content) {
  const findings = []
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0
    let match
    while ((match = rule.pattern.exec(content)) !== null) {
      const line = content.slice(0, match.index).split('\n').length
      findings.push({
        file: filePath,
        line,
        layer: rule.layer,
        match: match[0],
        message: rule.message,
      })
    }
  }
  return findings
}

export function runAudit(rootDir = process.cwd()) {
  const allFindings = []
  for (const relPath of FRANKX_VISUAL_TARGETS) {
    const absPath = path.join(rootDir, relPath)
    if (!fs.existsSync(absPath)) {
      allFindings.push({
        file: relPath,
        line: 1,
        layer: 'Layer 1 · Missing Primitive',
        match: relPath,
        message: 'Expected visual primitive file is missing',
      })
      continue
    }
    const content = fs.readFileSync(absPath, 'utf8')
    allFindings.push(...scanSourceForVisualSlop(relPath, content))
  }
  return allFindings
}

if (
  import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` ||
  process.argv[1]?.endsWith('audit-visual-slop.mjs')
) {
  const findings = runAudit(process.cwd())
  if (findings.length > 0) {
    for (const f of findings) {
      console.error(`${f.file}:${f.line} [${f.layer}] "${f.match}" — ${f.message}`)
    }
    process.exit(1)
  }
  console.log(`FrankX visual anti-slop gate passed (${FRANKX_VISUAL_TARGETS.length} primitives clean).`)
}

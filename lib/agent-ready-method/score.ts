import { CHECKS, LENSES, LENS_PRIORITY, STAGES, type Check, type Evidence, type LensId, type StageName } from './method.ts'

export interface Answer {
  /** 0 to 5. Ignored when evidence is 'unknown'. */
  score: number
  evidence: Evidence
}

export type Answers = Partial<Record<string, Answer>>

export type OrgSize = 'solo' | 'small' | 'team' | 'enterprise'

export type PathId = 'free-start' | 'private-session' | 'team-assessment' | 'sprint'

export interface LensResult {
  lens: LensId
  name: string
  /** Mean of answered checks, 0–5, one decimal. Null when fewer than half were answered. */
  score: number | null
  stage: StageName | 'Not assessed'
  answered: number
  observed: number
}

export interface Constraint {
  check: Check
  score: number
}

export interface Report {
  lenses: LensResult[]
  /** min(mean of assessed lenses, weakest assessed lens + 1), one decimal. */
  overall: number
  stage: StageName
  /** Share of all checks backed by observed evidence, 0–1. */
  confidence: number
  confidenceLabel: 'Low' | 'Medium' | 'High'
  constraints: Constraint[]
  nextMove: string
  path: PathId
  unknowns: Check[]
}

const round1 = (n: number) => Math.round(n * 10) / 10
const clamp = (n: number) => Math.max(0, Math.min(5, n))

export function stageFor(score: number): StageName {
  return STAGES[Math.min(5, Math.max(0, Math.floor(score + 1e-9)))]
}

export function recommendPath(overall: number, size: OrgSize): PathId {
  if (overall < 2) return 'free-start'
  if (overall >= 4) return 'sprint'
  return size === 'team' || size === 'enterprise' ? 'team-assessment' : 'private-session'
}

export function scoreAssessment(answers: Answers, size: OrgSize = 'small'): Report {
  const known = (c: Check): Answer | null => {
    const a = answers[c.id]
    return a && a.evidence !== 'unknown' ? { score: clamp(a.score), evidence: a.evidence } : null
  }

  const lenses: LensResult[] = LENSES.map((l) => {
    const checks = CHECKS.filter((c) => c.lens === l.id)
    const vals = checks.map(known).filter((a): a is Answer => a !== null)
    const assessed = vals.length * 2 >= checks.length
    const score = assessed ? round1(vals.reduce((s, a) => s + a.score, 0) / vals.length) : null
    return {
      lens: l.id,
      name: l.name,
      score,
      stage: score === null ? 'Not assessed' : stageFor(score),
      answered: vals.length,
      observed: vals.filter((a) => a.evidence === 'observed').length,
    }
  })

  const scored = lenses.filter((l) => l.score !== null).map((l) => l.score as number)
  const mean = scored.length ? scored.reduce((s, n) => s + n, 0) / scored.length : 0
  const weakest = scored.length ? Math.min(...scored) : 0
  const overall = round1(scored.length ? Math.min(mean, weakest + 1) : 0)

  const observed = CHECKS.filter((c) => answers[c.id]?.evidence === 'observed').length
  const confidence = round1(observed / CHECKS.length * 10) / 10
  const answeredAll = CHECKS.filter((c) => known(c) !== null).length
  const confidenceLabel = answeredAll < CHECKS.length / 2 ? 'Low' : confidence >= 0.5 ? 'High' : confidence >= 0.2 ? 'Medium' : 'Low'

  const constraints: Constraint[] = []
  for (const c of CHECKS) {
    const a = known(c)
    if (a) constraints.push({ check: c, score: a.score })
  }
  constraints.sort((x, y) => x.score - y.score || LENS_PRIORITY.indexOf(x.check.lens) - LENS_PRIORITY.indexOf(y.check.lens))
  constraints.splice(3)

  return {
    lenses,
    overall,
    stage: stageFor(overall),
    confidence,
    confidenceLabel,
    constraints,
    nextMove: constraints[0]?.check.move ?? 'Answer the Leadership and Operations checks first.',
    path: recommendPath(overall, size),
    unknowns: CHECKS.filter((c) => known(c) === null),
  }
}

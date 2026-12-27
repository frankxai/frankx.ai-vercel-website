import fs from 'node:fs'
import path from 'node:path'

export interface ArenaRuleFailure {
  id: string
  bucket: string
  lostPoints: number
  evidence: string
}

export interface ArenaEntryRecord {
  id: string
  briefId: string
  briefTitle: string
  track: string
  contestantId: string
  model: string
  vendor: string
  harness: string
  mode: string
  bytes: number
  sha256: string
  mechanicalScore: number
  mechanicalBuckets: {
    security: number
    seo_agent: number
    mobile_a11y: number
    craft_depth: number
  }
  passedRules: number
  totalRules: number
  failedRules: ArenaRuleFailure[]
  blindJudgeScore: number | null
  overallScore: number
  judgeWins: number
  judgeLosses: number
  judgeTies: number
}

export interface ArenaSkillLiftRow {
  briefId: string
  model: string
  rawMechanical: number
  sdkMechanical: number
  deltaMechanical: number
  rawJudge: number | null
  sdkJudge: number | null
  deltaJudge: number | null
  rawOverall: number
  sdkOverall: number
  deltaOverall: number
}

export interface ArenaJudgmentRecord {
  pairId: string
  briefId: string
  judgeModel: string
  judgeVendor: string
  slotA: string
  slotB: string
  winnerSlot: 'A' | 'B' | 'tie'
  winnerContestant: string
  scoreA: number | null
  scoreB: number | null
  rationale: string
  defects: string[]
}

export interface ArenaBriefSpec {
  id: string
  title: string
  track: string
  weight: number
  summary: string
  requirements: string[]
}

export interface ArenaRoundReceipt {
  schemaVersion: string
  roundId: string
  title: string
  date: string
  generatedAt: string
  browser_capture_status: string
  limitations: string[]
  briefs: ArenaBriefSpec[]
  summary: {
    totalEntries: number
    totalJudgments: number
    scoreSpread: number
    separationCheckPassed: boolean
    meanDeltaMechanical: number | null
    meanDeltaJudge: number | null
    meanDeltaOverall: number | null
  }
  skillLift: ArenaSkillLiftRow[]
  entries: ArenaEntryRecord[]
  judgments: ArenaJudgmentRecord[]
}

const ROUNDS_DIR = path.join(process.cwd(), 'lib', 'design-lab', 'rounds')

export function listArenaRounds(): ArenaRoundReceipt[] {
  if (!fs.existsSync(ROUNDS_DIR)) return []
  const files = fs
    .readdirSync(ROUNDS_DIR)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.schema.json'))
    .sort()
    .reverse()

  const out: ArenaRoundReceipt[] = []
  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(ROUNDS_DIR, file), 'utf8')) as ArenaRoundReceipt
      if (parsed?.roundId && Array.isArray(parsed.entries)) {
        out.push(parsed)
      }
    } catch {
      // Skip malformed files safely rather than breaking static rendering
    }
  }
  return out
}

export function getArenaRound(roundId: string): ArenaRoundReceipt | undefined {
  return listArenaRounds().find((r) => r.roundId === roundId)
}

export function getArenaArtifactHtml(roundId: string, briefId: string, contestantId: string): string | undefined {
  if (!/^[a-z0-9-]+$/i.test(roundId) || !/^[a-z0-9-]+$/i.test(briefId) || !/^[a-z0-9.-]+$/i.test(contestantId)) {
    return undefined
  }
  const filePath = path.join(ROUNDS_DIR, 'artifacts', roundId, briefId, `${contestantId}.html`)
  if (!fs.existsSync(filePath)) return undefined
  return fs.readFileSync(filePath, 'utf8')
}

export function getArenaBriefSlugEntries(): { roundId: string; briefId: string; slug: string; brief: ArenaBriefSpec; round: ArenaRoundReceipt }[] {
  const out: { roundId: string; briefId: string; slug: string; brief: ArenaBriefSpec; round: ArenaRoundReceipt }[] = []
  for (const round of listArenaRounds()) {
    for (const brief of round.briefs) {
      out.push({
        roundId: round.roundId,
        briefId: brief.id,
        slug: brief.id.toLowerCase(),
        brief,
        round,
      })
    }
  }
  return out
}

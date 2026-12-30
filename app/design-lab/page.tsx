import { designExperiments } from '@/lib/design-lab/experiments'
import { listArenaRounds, getArenaArtifactHtml } from '@/lib/design-lab/arena-rounds'
import { DesignLabArenaHub, type HubBattlePair } from '@/components/design-lab/DesignLabArenaHub'

export default function DesignLabPage() {
  const rounds = listArenaRounds()
  const latest = rounds[0]
  const battlePairs: HubBattlePair[] = []

  if (latest) {
    for (const brief of latest.briefs) {
      const candidates = latest.entries.filter((e) => e.briefId === brief.id)
      const raw = candidates.find((e) => e.mode === 'raw-one-shot')
      const sdk = raw
        ? candidates.find((e) => e.model === raw.model && e.mode === 'sdk-assisted')
        : undefined
      if (!raw || !sdk) continue

      const rawHtml = getArenaArtifactHtml(latest.roundId, brief.id, raw.contestantId)
      const sdkHtml = getArenaArtifactHtml(latest.roundId, brief.id, sdk.contestantId)
      if (!rawHtml || !sdkHtml) continue
      battlePairs.push({
        briefId: brief.id,
        briefTitle: brief.title,
        briefSummary: brief.summary,
        slotA: {
          id: raw.id,
          label: raw.contestantId,
          modelLabel: raw.model,
          modeLabel: raw.mode,
          harnessLabel: raw.harness,
          mechanicalScore: raw.mechanicalScore,
          blindJudgeScore: raw.blindJudgeScore,
          overallScore: raw.overallScore,
          sha256: raw.sha256,
          htmlDoc: rawHtml,
        },
        slotB: {
          id: sdk.id,
          label: sdk.contestantId,
          modelLabel: sdk.model,
          modeLabel: sdk.mode,
          harnessLabel: sdk.harness,
          mechanicalScore: sdk.mechanicalScore,
          blindJudgeScore: sdk.blindJudgeScore,
          overallScore: sdk.overallScore,
          sha256: sdk.sha256,
          htmlDoc: sdkHtml,
        },
      })
    }
  }

  return (
    <DesignLabArenaHub
      rounds={rounds}
      battlePairs={battlePairs}
      archivedStudies={designExperiments}
    />
  )
}

import ExecutiveDeskClient from '@/components/command-center/ExecutiveDeskClient'
import { planInitiatives } from '@/lib/plan/initiatives'
import { getEditorialIssues, getFrontierAutomationCatalog } from '@/lib/studio/editorial-state'

export default function CommandCenterPage() {
  const issues = getEditorialIssues()
  const catalog = getFrontierAutomationCatalog()

  const initiativesSummary = planInitiatives.map((item) => ({
    slug: item.slug,
    title: item.title,
    subtitle: item.subtitle,
    track: item.track,
    status: item.status,
    priority: item.priority,
    progress: item.progress,
    leadAgent: item.leadAgent,
    lastUpdated: item.lastUpdated,
    doneTasks: item.tasks.filter((t) => t.status === 'done').length,
    totalTasks: item.tasks.length,
  }))

  return (
    <main tabIndex={-1} className="min-h-screen bg-[#0a0a0b] text-[#ededed]">
      <ExecutiveDeskClient
        issues={issues}
        initiatives={initiativesSummary}
        blueprints={catalog.blueprints}
        spokes={catalog.spokes}
        lockedWebhooksCount={catalog.lockedWebhooksCount}
      />
    </main>
  )
}

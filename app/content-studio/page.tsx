import FrontierEditorialWorkbench from '@/components/studio/FrontierEditorialWorkbench'
import { getEditorialIssues, getFrontierAutomationCatalog } from '@/lib/studio/editorial-state'

export default function ContentStudioPage() {
  const issues = getEditorialIssues()
  const catalog = getFrontierAutomationCatalog()

  return (
    <main tabIndex={-1} className="min-h-screen bg-[#0a0a0b] text-[#ededed]">
      <FrontierEditorialWorkbench issues={issues} spokes={catalog.spokes} />
    </main>
  )
}

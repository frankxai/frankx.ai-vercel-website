import type { ReactNode } from 'react'

import { StudioNav } from './StudioNav'

export function StudioShell({
  current,
  sessionsOpen,
  children,
}: {
  current: string
  sessionsOpen: boolean
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-void pb-24 pt-24 lg:pt-32 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-[1440px] xl:grid xl:grid-cols-[11.5rem_minmax(0,1fr)] xl:gap-10 xl:px-10">
        <StudioNav current={current} sessionsOpen={sessionsOpen} />
        <div className="min-w-0 px-5 pt-10 sm:px-8 xl:px-0 xl:pt-0 print:p-0">{children}</div>
      </div>
    </div>
  )
}

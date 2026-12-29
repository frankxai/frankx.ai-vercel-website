import type { ReactNode } from 'react'

import { StudioNav } from './StudioNav'

export function StudioShell({
  current,
  sessionsOpen,
  nav = 'side',
  children,
}: {
  current: string
  sessionsOpen: boolean
  /** Offer pages use the top strip, so the page has one column and one action. */
  nav?: 'side' | 'top'
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-void pb-24 pt-24 lg:pt-32 print:min-h-0 print:bg-white print:p-0">
      {nav === 'top' ? (
        <div className="mx-auto max-w-[1280px] lg:-mt-6">
          <StudioNav current={current} sessionsOpen={sessionsOpen} top />
          <div className="min-w-0 px-5 pt-10 sm:px-8 lg:pt-14">{children}</div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1440px] xl:grid xl:grid-cols-[11.5rem_minmax(0,1fr)] xl:gap-10 xl:px-10">
          <StudioNav current={current} sessionsOpen={sessionsOpen} />
          <div className="min-w-0 px-5 pt-10 sm:px-8 xl:px-0 xl:pt-0 print:p-0">{children}</div>
        </div>
      )}
    </div>
  )
}

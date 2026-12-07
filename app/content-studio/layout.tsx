import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Frontier Editorial Workbench | FrankX Studio',
  description:
    'Compose 4-beat Frontier Intelligence editions, inspect live 4-gate structural anti-slop telemetry, stage visual asset briefs, and export canonical MDX drafts.',
  robots: { index: false, follow: false },
}

export default function ContentStudioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FrankX Executive Desk | Command Center',
  description:
    'Private executive view of newsletter issue pipeline, active initiatives, human-gated n8n blueprints, and daily studio rituals.',
  robots: { index: false, follow: false },
}

export default function CommandCenterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}

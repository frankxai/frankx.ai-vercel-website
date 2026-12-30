import type { Metadata } from 'next'
import { siteConfig } from '@/lib/seo'
import { LivingSdkShowcase } from '@/components/design-lab/LivingSdkShowcase'

export const metadata: Metadata = {
  title: 'Living UI SDK | Design Lab',
  description:
    'MIT and GSAP No-Charge motion, adaptive liquid-glass, procedural 3D, and agent-readable offer components installable via the FrankX shadcn registry.',
  alternates: {
    canonical: `${siteConfig.url}/design-lab/sdk`,
  },
  openGraph: {
    title: 'Living UI SDK | FrankX Design Lab',
    description:
      'Reduced-motion verified motion, liquid-glass, procedural canvas, and WebMCP UI primitives.',
    type: 'website',
    url: `${siteConfig.url}/design-lab/sdk`,
  },
}

export default function DesignLabSdkPage() {
  return <LivingSdkShowcase />
}

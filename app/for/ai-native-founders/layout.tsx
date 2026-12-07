import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  canonical: './',
  title: 'For AI-Native Founders — Category-Scale Systems for Lean Teams | FrankX',
  description:
    'Architecture, unit economics, content atomization, and human-gated capital planes for founders building category-scale AI-native companies with small teams.',
  keywords: [
    'ai native founder',
    'billion dollar ai company architecture',
    'lean ai startup stack',
    'multi-agent company operating system',
    'byok vs multi-tenant ai',
    'founder content engine',
  ],
  path: '/for/ai-native-founders',
})

export default function AiNativeFoundersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

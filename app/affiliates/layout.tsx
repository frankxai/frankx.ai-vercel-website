import PartnerWorkflows from '@/components/affiliates/PartnerWorkflows'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'AI tools and affiliate links',
  description: 'Try five small tests for research, voice, imagery, video and agents. See where FrankX may earn a referral commission.',
  path: '/affiliates',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-950 pt-28 text-slate-100">
      <header className="mx-auto max-w-3xl px-4 pb-10 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">AI tools and affiliate links</h1>
        <p className="mt-4 leading-relaxed text-slate-300">
          I mark affiliate links next to the button. Read my{' '}
          <a href="/partners" className="text-emerald-200 underline underline-offset-4">affiliate policy</a>.
        </p>
      </header>
      <PartnerWorkflows />
      {children}
    </div>
  )
}

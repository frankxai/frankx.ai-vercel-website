import Link from 'next/link'
import { EmailSignup } from '@/components/email-signup'
import {
  DEMAND_CAPTURE_INTENTS,
  LAUNCH_LIST_INTENTS,
  sanitizeIntent,
  WAITLIST_INTENTS,
} from '@/lib/diagnostic/waitlist-intents'
import { sanitizeSource, SKILL_REPO_SOURCES } from '@/lib/waitlist-sources'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Waitlist | FrankX',
  description:
    'Join the FrankX waitlist for planned courses, product launches, and launch announcements.',
  path: '/waitlist',
})

type WaitlistPageProps = {
  searchParams?: Promise<{
    intent?: string | string[]
    source?: string | string[]
    utm_source?: string | string[]
  }>
}

const intentLabelMap: Record<string, string> = {
  'course-conscious-ai-foundations': 'Conscious AI Foundations',
  'course-agent-architecture-systems': 'Agent Architecture Systems',
  'course-creator-business-systems': 'Creator Business Systems',
  'creative-ai-toolkit': 'Creative AI Toolkit',
  'creation-chronicles': 'Creation Chronicles',
  'suno-prompt-library': 'Suno Prompt Library',
  'aurora-ui-kit': 'Aurora UI Kit',
  'agentic-content-engine': 'Agentic Content Engine',
}

export default async function WaitlistPage({ searchParams }: WaitlistPageProps) {
  const params = await searchParams
  // Skill-repo READMEs link here with ?source=<tag>. The tag travels with the signup so
  // each repo's referrals can be counted; a known repo also gets its own next paid step.
  const sourceTag = sanitizeSource(params?.source) || sanitizeSource(params?.utm_source)
  const skillRepo = SKILL_REPO_SOURCES[sourceTag]
  const intent = sanitizeIntent(params?.intent) || skillRepo?.nextIntent || ''
  const signupSource = sourceTag ? `/waitlist?source=${sourceTag}` : '/waitlist'
  // Keep the existing list routing for other waitlist entry points.
  const productLaunch = LAUNCH_LIST_INTENTS.has(intent)
    ? WAITLIST_INTENTS[intent]
    : undefined
  const selectedIntentLabel = productLaunch?.label ?? intentLabelMap[intent]
  // Per-product waitlist with demand capture (role, price band, reason) for products whose
  // checkout is not open. The list routing above is unchanged; the intent travels with the signup.
  const askDemand = DEMAND_CAPTURE_INTENTS.has(intent)

  return (
    <main className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-3xl px-6 py-20 pt-28 space-y-8">
        {skillRepo ? (
          <header className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-emerald-400/70">
              From {skillRepo.repoLabel.toLowerCase()}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-balance">
              You have the free skills. Here is the next step.
            </h1>
            <p className="text-white/65 text-lg leading-relaxed">
              {skillRepo.freeValue} {skillRepo.nextName} is the paid system for running that work
              end to end. Join the launch list and you will hear first when checkout opens.
            </p>
          </header>
        ) : (
          <header className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-emerald-400/70">FrankX Waitlist</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              {askDemand ? 'Join the waitlist' : 'Get launch updates'}
            </h1>
            <p className="text-white/65 text-lg leading-relaxed">
              {askDemand
                ? `We will email you when ${selectedIntentLabel} is available to buy.`
                : 'Join once and get launch updates for planned courses and product releases.'}
            </p>
          </header>
        )}

        {skillRepo && (
          <section
            aria-labelledby="next-step-heading"
            className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-6 md:p-8 space-y-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="next-step-heading" className="text-2xl font-semibold tracking-tight">
                {skillRepo.nextName}
              </h2>
              <span className="font-mono text-xl text-white/90">{skillRepo.nextPrice}</span>
            </div>
            <p className="text-white/70 leading-relaxed">{skillRepo.nextPromise}</p>
            <p className="text-sm text-white/50">
              Checkout is not open yet. Joining reserves launch notice; no card is charged.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href={skillRepo.nextHref}
                className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
              >
                See what is in {skillRepo.nextName}
              </Link>
              <a
                href={skillRepo.repoUrl}
                className="text-white/60 underline underline-offset-4 hover:text-white"
              >
                Back to the free repo
              </a>
            </div>
          </section>
        )}

        {selectedIntentLabel && !skillRepo && (
          <section className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-4 text-sm text-cyan-100/90">
            Interest tagged: <span className="font-semibold">{selectedIntentLabel}</span>
          </section>
        )}

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
          <EmailSignup
            listType={productLaunch?.listType ?? 'courses-waitlist'}
            intent={intent || undefined}
            intentLabel={selectedIntentLabel}
            source={signupSource}
            showName
            askDemand={askDemand}
            buttonText={askDemand ? 'Join the waitlist' : skillRepo ? 'Join the launch list' : 'Join Waitlist'}
            placeholder="you@company.com"
          />
        </section>
      </div>
    </main>
  )
}

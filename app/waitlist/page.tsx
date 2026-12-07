import Link from 'next/link'
import { ArrowUpRight, Cpu, LibraryBig, UsersRound } from 'lucide-react'

import { EmailSignup } from '@/components/email-signup'
import {
  DEMAND_CAPTURE_INTENTS,
  LAUNCH_LIST_INTENTS,
  sanitizeIntent,
  sanitizeSource,
  WAITLIST_INTENTS,
} from '@/lib/diagnostic/waitlist-intents'
import { createMetadata } from '@/lib/seo'
import { skillRepoForSource } from '@/lib/waitlist-sources'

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
  'gencreator-income-kit': 'GenCreator Studio & Income Kit',
  'multi-agent-ops': 'Multi-Agent Ops + Agentic Engineering OS',
  'arcanea-worldkeeper-kit': 'Arcanea Worldkeeper Kit',
  'sovereign-box-pro': 'Sovereign Box Pro',
}

// Where a visitor goes next if they want to build today instead of waiting.
// Each line points at a live page with its own pricing; nothing here is promised that the
// destination does not already state.
const nextSteps = [
  {
    href: '/acos',
    icon: Cpu,
    title: 'The kernel',
    body: 'Agentic Creator OS: the skills, agents and commands this site runs on. Open source and free to clone today.',
  },
  {
    href: '/playbooks',
    icon: LibraryBig,
    title: 'Playbooks',
    body: 'Field guides for stacking, building, operating and architecting AI agents.',
  },
  {
    href: '/work-with-me',
    icon: UsersRound,
    title: 'Managed AI team',
    body: 'A fractional AI Architect on your team: architecture reviews, design sessions and team coaching.',
  },
] as const

export default async function WaitlistPage({ searchParams }: WaitlistPageProps) {
  const params = await searchParams
  // Referral tag, e.g. ?source=motion-design-skills from a skills repo README. It rides
  // on the signup as the referrer and utm_source so the list can be split by origin.
  const referral = sanitizeSource(params?.source) || sanitizeSource(params?.utm_source)
  // A known skill repo also gets its own next paid product. An explicit intent still wins:
  // when it names a different product, the repo offer is not shown and the tag only
  // rides along as attribution.
  const explicitIntent = sanitizeIntent(params?.intent)
  const repoSource = skillRepoForSource(referral)
  const skillRepo =
    repoSource && (!explicitIntent || explicitIntent === repoSource.nextIntent)
      ? repoSource
      : undefined
  const intent = explicitIntent || skillRepo?.nextIntent || ''
  // Keep the existing list routing for other waitlist entry points.
  const productLaunch = LAUNCH_LIST_INTENTS.has(intent)
    ? WAITLIST_INTENTS[intent]
    : undefined
  const selectedIntentLabel = productLaunch?.label ?? intentLabelMap[intent]
  // Per-product waitlist with demand capture (role, price band, reason) for products whose
  // checkout is not open. The list routing above is unchanged; the intent travels with the signup.
  const askDemand = DEMAND_CAPTURE_INTENTS.has(intent)

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#0a0a0b] text-white">
      {/* Light field the glass sits on. Without something underneath, blur reads as grey. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-12rem] h-[34rem] w-[34rem] -translate-x-[70%] rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute left-1/2 top-[6rem] h-[28rem] w-[28rem] -translate-x-[10%] rounded-full bg-cyan-500/15 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-3xl space-y-10 px-4 pb-24 pt-28 sm:px-6">
        <header className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-emerald-300/90 backdrop-blur-md">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {skillRepo ? `From ${skillRepo.repoLabel.toLowerCase()}` : 'FrankX waitlist'}
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            {skillRepo
              ? 'You have the free skills. Here is the next step.'
              : askDemand
                ? 'Join the waitlist'
                : 'Get launch updates'}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-white/70">
            {skillRepo
              ? `${skillRepo.freeValue} ${skillRepo.nextName} is the paid system for running that work end to end. Join the launch list and you will hear first when checkout opens.`
              : askDemand
                ? `We will email you when ${selectedIntentLabel} is available to buy.`
                : 'Join once and get launch updates for planned courses and product releases.'}
          </p>
        </header>

        {skillRepo && (
          <section
            aria-labelledby="next-step-heading"
            className="relative space-y-4 rounded-[2rem] border border-emerald-300/20 bg-emerald-400/[0.06] p-6 backdrop-blur-xl md:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="next-step-heading" className="text-2xl font-semibold tracking-tight">
                {skillRepo.nextName}
              </h2>
              <span className="font-mono text-xl text-white/90">{skillRepo.nextPrice}</span>
            </div>
            <p className="leading-relaxed text-white/70">{skillRepo.nextPromise}</p>
            <p className="text-sm text-white/55">
              Checkout is not open yet. Joining reserves launch notice; no card is charged.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href={skillRepo.nextHref}
                className="rounded-sm text-emerald-300 underline underline-offset-4 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                See what is in {skillRepo.nextName}
              </Link>
              <a
                href={skillRepo.repoUrl}
                className="rounded-sm text-white/60 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Back to the free repo
              </a>
            </div>
          </section>
        )}

        {selectedIntentLabel && !skillRepo && (
          <section className="rounded-full border border-cyan-300/20 bg-cyan-400/[0.08] px-5 py-3 text-sm text-cyan-100/90 backdrop-blur-md">
            Interest tagged: <span className="font-semibold">{selectedIntentLabel}</span>
          </section>
        )}

        <section className="relative rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl md:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
          <EmailSignup
            listType={productLaunch?.listType ?? 'courses-waitlist'}
            intent={intent || undefined}
            intentLabel={selectedIntentLabel}
            source={referral ? `/waitlist?source=${referral}` : '/waitlist'}
            utmSource={referral || undefined}
            showName
            askDemand={askDemand}
            buttonText={skillRepo ? 'Join the launch list' : 'Join the waitlist'}
            placeholder="you@company.com"
            className="max-w-none"
          />
        </section>

        <section aria-labelledby="build-now" className="space-y-4">
          <div className="space-y-1">
            <h2 id="build-now" className="text-xl font-semibold tracking-tight">
              Ready to build now
            </h2>
            <p className="text-white/60">Three ways in, open today.</p>
          </div>
          <ul className="space-y-3">
            {nextSteps.map(({ href, icon: Icon, title, body }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-start gap-4 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-colors hover:border-emerald-300/30 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b] motion-reduce:transition-none"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-emerald-300">
                    <Icon aria-hidden className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-medium text-white">
                      {title}
                      <ArrowUpRight
                        aria-hidden
                        className="h-4 w-4 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-300 motion-reduce:transition-none"
                      />
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-white/65">{body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}

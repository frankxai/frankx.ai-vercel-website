import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { StudioShell } from '@/components/resource-studio/StudioShell'
import { FOCUS, PRIMARY } from '@/components/resource-studio/styles'
import {
  REPLY_WORKING_DAYS,
  SESSION_OFFERS,
  formatSessionPrice,
  type SessionKey,
} from '@/lib/sessions/offers'
import { packsFor } from '@/lib/sessions/sample-packs'
import { socialLinks, socialPosts } from '@/lib/social-links'

import { OfferViewed } from './OfferViewed'
import { SamplePacks } from './SamplePacks'
import { SessionRequestForm } from './SessionRequestForm'

const PORTRAIT = '/images/portraits/frank-presenting-oracle-2025.jpg'
const days = REPLY_WORKING_DAYS

interface OfferCopy {
  headline: string
  intro: string
  audience: string
  action: string
  bandTitle: string
  alone: { text: string; label: string; href: string }
  steps: { when: string; what: string }[]
  about: string
  proof: { label: string; note: string; href: string }[]
  promise: string
  limits: string[]
  questions: { q: string; a: string }[]
}

const COPY: Record<SessionKey, OfferCopy> = {
  mentorship: {
    headline: 'Move into applied AI with a 30-day plan built for you',
    intro:
      'Send me one question about your move. I study your situation, work through it with you for 45 minutes and write you a plan you can start the day it arrives.',
    audience: 'For cloud architects, solution engineers, consultants and software engineers',
    action: 'Send your question',
    bandTitle: 'Get this for your own situation',
    alone: { text: 'Prefer to do it alone?', label: 'Build a plan with the free career navigator', href: '/resources/career-navigator' },
    steps: [
      { when: 'Today', what: 'You send one question. It costs nothing.' },
      { when: `Within ${days} working days`, what: 'I reply with a time, or tell you I am not the right person.' },
      { when: '45 minutes', what: 'I have read your background. We work until you know what to do first and what to skip.' },
      { when: `${days} working days later`, what: 'Your 30-day plan arrives, with checked resources and an exercise I have run myself.' },
    ],
    about:
      'I spent almost five years at Oracle, where I worked as an AI architect. Now I design AI systems independently and publish how they are built. The exercises in your plan come from labs like these.',
    proof: [
      { label: 'Eval harness lab', note: 'A test suite that never failed, and how to fix it', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/04-eval-harness' },
      { label: 'Tool authority lab', note: 'A gate between an agent and what it may change', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate' },
      { label: 'Production agent systems', note: 'Nine free modules, from system brief to portfolio proof', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/curriculum/production-agent-systems' },
    ],
    promise: 'If the plan does not answer your question, tell me within seven days. I rework it once. If it still misses, you get your €200 back.',
    limits: [
      'Interview questions or inside information',
      'A guaranteed job or raise',
      'Your project built or your CV written for you',
      'Accredited coaching. I am an architect who mentors',
    ],
    questions: [
      { q: 'What if I already build evaluations?', a: 'Then your plan starts further along. Say what you have built and we work on the next gap.' },
      { q: 'Do I need to code?', a: 'You need to be comfortable around software. Most applied AI roles expect some code, and your plan says how much for yours.' },
      { q: 'Can my employer pay?', a: 'Yes. Say so when you write and I make the invoice out to the company.' },
      { q: 'What if I want more help afterwards?', a: 'Finish the 30 days first. Then we look at what changed and decide whether working together for longer makes sense.' },
    ],
  },
  strategy: {
    headline: 'Know what to build with AI before you pay',
    intro:
      'Bring me one decision: build or buy, continue or stop, one agent or several. I review it, challenge it with you for 45 minutes and give you my recommendation in writing.',
    audience: 'For founders and technology leads with a budget to commit',
    action: 'Ask for a recommendation',
    bandTitle: 'Get this for your own decision',
    alone: { text: 'Prefer to check it yourself?', label: 'Run the free architecture review', href: '/resources/architecture-review' },
    steps: [
      { when: 'Today', what: 'You describe the decision in a few lines. It costs nothing.' },
      { when: `Within ${days} working days`, what: 'I reply with a time, or tell you I am not the right person. Then you send the quote or design, under an NDA if you want one.' },
      { when: '45 minutes', what: 'I have read it all. We test the options and name the assumption most likely to break.' },
      { when: `${days} working days later`, what: 'My recommendation arrives in writing, with what would change it and your next steps.' },
    ],
    about:
      'I spent almost five years at Oracle, where I worked as an AI architect. Now I design AI systems independently and publish how they are built. My studio also builds systems. If your decision leads there, I say so, and the recommendation is yours to take anywhere. If I earn from a tool I name, I tell you that too.',
    proof: [
      { label: 'Tool authority lab', note: 'A gate between an agent and what it may change', href: 'https://github.com/frankxai/ai-architect-academy/tree/main/labs/05-tool-authority-gate' },
      { label: 'Architecture library', note: 'Blueprints for agent systems, free to read', href: '/ai-architecture' },
      { label: 'AI Architect', note: 'Describe one job and get a one-page blueprint, free', href: '/architect' },
    ],
    promise: 'If the recommendation does not settle your decision, tell me within seven days. I rework it once. If it still misses, you get your €300 back.',
    limits: [
      'Building or testing the system for you',
      'Research beyond the one decision',
      'Legal, security or compliance sign-off',
      'A guaranteed saving',
    ],
    questions: [
      { q: 'How do I share a confidential quote?', a: 'Describe it in general terms first. Once I have accepted, we sign an NDA if you want one, and you send the document by email.' },
      { q: 'Do you invoice companies?', a: 'Yes, with VAT shown. A colleague can join the call too. Bring the person who has to live with the decision.' },
      { q: 'What if we need more than one session?', a: 'Settle this decision first. Longer work runs through the architecture studio, with its own scope and price.' },
    ],
  },
}

const H2 = 'text-balance font-display text-[clamp(1.875rem,3.4vw,2.875rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white'
const TEXT_LINK = `rounded text-white underline decoration-white/40 underline-offset-4 hover:decoration-white ${FOCUS}`

export function SessionOfferPage({ session }: { session: SessionKey }) {
  const offer = SESSION_OFFERS[session]
  const copy = COPY[session]
  const other = SESSION_OFFERS[session === 'mentorship' ? 'strategy' : 'mentorship']
  return (
    <StudioShell current={offer.path} sessionsOpen nav="top">
      <OfferViewed session={session} />

      <section className="relative">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="mb-4 text-[0.95rem] leading-6 text-[#e9d8b4]">{copy.audience}</p>
            <h1 className="[text-wrap:pretty] font-display text-[clamp(2.375rem,5.4vw,4.75rem)] font-semibold leading-[1.01] tracking-[-0.04em] text-white">
              {copy.headline}
            </h1>
          </div>
          <div className="lg:pb-2">
            <div className="mb-5 flex items-center gap-3">
              <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full">
                <Image src={PORTRAIT} alt="" width={400} height={300} priority className="absolute left-[-108px] top-[-112px] w-[400px] max-w-none" />
              </span>
              <p className="leading-5 text-white">
                Frank Riemer
                <span className="block text-sm leading-6 text-white/70">AI Architect</span>
              </p>
            </div>
            <p className="max-w-[54ch] text-lg leading-8 text-white/85">{copy.intro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#request" className={PRIMARY}>{copy.action}</a>
              <p className="leading-6 text-white">
                {formatSessionPrice(offer)}
                <span className="block text-sm text-white/70">Free to send. You pay once we have a time.</span>
              </p>
            </div>
          </div>
        </div>
        <div id="example" className="relative mt-12 scroll-mt-28 lg:mt-14">
          {/* One lamp over the desk: it lifts the sheet off the dark page. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[8%] -top-24 h-72 bg-[radial-gradient(closest-side,rgba(233,216,180,0.16),transparent)]" />
          <div className="relative">
            <SamplePacks packs={packsFor(session)} />
          </div>
        </div>
      </section>

      <section aria-label="Next step" className="mt-14 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 lg:mt-16">
        <div>
          <h2 className={H2}>{copy.bandTitle}</h2>
          <p className="mt-3 leading-7 text-white/80">
            {copy.alone.text}{' '}
            <Link href={copy.alone.href} className={TEXT_LINK}>{copy.alone.label}</Link>
          </p>
        </div>
        <a href="#request" className={PRIMARY}>{copy.action}</a>
      </section>

      <section className="mt-28 lg:mt-36">
        <h2 className={H2}>How it goes</h2>
        <ol className="mt-10 grid lg:grid-cols-4">
          {copy.steps.map((step, i) => (
            <li key={step.when} className="relative border-l border-[#e9d8b4]/35 pb-10 pl-7 last:border-transparent last:pb-0 lg:border-l-0 lg:border-t lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-8 lg:last:border-[#e9d8b4]/35">
              <span
                aria-hidden
                className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#e9d8b4] lg:-top-[7px] lg:left-0 ${i === copy.steps.length - 1 ? 'bg-[#e9d8b4]' : 'bg-void'}`}
              />
              <p className="font-display text-xl font-semibold tracking-[-0.02em] text-white">{step.when}</p>
              <p className="mt-2 max-w-[34ch] leading-7 text-white/80">{step.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-28 grid gap-10 lg:mt-36 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-center lg:gap-20">
        <figure className="max-w-[22rem]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]">
            {/* The source is a wide stage photo. This crop shows Frank and leaves the slide out. */}
            <Image
              src={PORTRAIT}
              alt="Frank Riemer speaking into a microphone"
              width={1920}
              height={1440}
              sizes="1000px"
              className="absolute left-[-66%] top-[-62%] h-auto w-[285%] max-w-none"
            />
          </div>
          <figcaption className="mt-3 text-sm leading-6 text-white/70">
            Speaking in 2025, in my former role at Oracle. Oracle does not endorse FrankX.
          </figcaption>
        </figure>
        <div>
          <h2 className={H2}>You work with me, Frank Riemer</h2>
          <p className="mt-5 max-w-[58ch] text-lg leading-8 text-white/85">{copy.about}</p>
          <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {copy.proof.map((item) => {
              const external = item.href.startsWith('http')
              const inner = (
                <>
                  <span>
                    <span className="block font-medium text-white">{item.label}</span>
                    <span className="block leading-7 text-white/75">{item.note}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0 text-white/60 transition-colors group-hover:text-white motion-reduce:transition-none" />
                </>
              )
              const look = `group flex items-center justify-between gap-6 rounded py-4 ${FOCUS}`
              return (
                <li key={item.href}>
                  {external ? (
                    <a href={item.href} target="_blank" rel="noopener" className={look}>
                      {inner}
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link href={item.href} className={look}>{inner}</Link>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 leading-7 text-white/75">
            <a href={socialLinks.linkedin} target="_blank" rel="noopener" className={TEXT_LINK}>
              My LinkedIn profile<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={socialPosts.oracleDeparture} target="_blank" rel="noopener" className={TEXT_LINK}>
              My note on leaving Oracle<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </section>

      <section className="mt-28 rounded-[2rem] bg-[#f3efe6] p-6 text-[#171915] sm:p-10 lg:mt-36 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-16 lg:p-14">
        <div>
          <h2 className="text-balance font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
            It answers your question, or you get your money back
          </h2>
          <p className="mt-5 max-w-[54ch] text-lg leading-8 text-[#3b3f37]">{copy.promise}</p>
          <p className="mt-4 max-w-[58ch] leading-7 text-[#3b3f37]">
            This session format is new, so there are no client reviews to show you yet. That is why the full example is
            on this page and why the risk is mine.
          </p>
          <p className="mt-4 max-w-[58ch] leading-7 text-[#3b3f37]">
            If I cancel, you choose a new time or a full refund. You can move the call up to 24 hours before. The{' '}
            <Link href="/legal/refund" className="rounded underline decoration-[#171915]/40 underline-offset-4 hover:decoration-[#171915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171915]">
              refund policy
            </Link>{' '}
            covers the rest, and your legal rights as a consumer stay as they are.
          </p>
        </div>
        <div className="mt-10 border-t border-[#171915]/15 pt-8 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <h3 className="font-semibold">What I cannot give you</h3>
          <ul className="mt-3 space-y-2.5 leading-7 text-[#3b3f37]">
            {copy.limits.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section id="request" aria-labelledby="request-title" className="mt-28 scroll-mt-24 lg:mt-36">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20">
          <div>
            <h2 id="request-title" className={H2}>{copy.action}</h2>
            <p className="mb-9 mt-3 max-w-[52ch] leading-7 text-white/80">
              I read every one myself and answer within {days} working days. If I am not the right person, I say so and
              you owe nothing.
            </p>
            <SessionRequestForm session={session} />
          </div>
          <div className="space-y-8 leading-7 lg:pt-3">
            {copy.questions.map((item) => (
              <div key={item.q}>
                <h3 className="font-medium text-white">{item.q}</h3>
                <p className="mt-1.5 text-white/80">{item.a}</p>
              </div>
            ))}
            <div>
              <h3 className="font-medium text-white">
                {session === 'mentorship' ? 'Deciding something for a company?' : 'Is this about your own career?'}
              </h3>
              <p className="mt-1.5">
                <Link href={other.path} className={TEXT_LINK}>
                  {session === 'mentorship' ? 'See the strategy session' : 'See the mentorship session'}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-24 text-sm leading-6 text-white/70">
        FrankX is an independent project and is not affiliated with, endorsed by or sponsored by Oracle.
      </p>
    </StudioShell>
  )
}

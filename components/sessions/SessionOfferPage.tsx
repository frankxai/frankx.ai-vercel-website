import Image from 'next/image'
import Link from 'next/link'

import { StudioShell } from '@/components/resource-studio/StudioShell'
import { FOCUS, PRIMARY } from '@/components/resource-studio/styles'
import { REPLY_WORKING_DAYS, SESSION_OFFERS, formatSessionPrice, type SessionKey } from '@/lib/sessions/offers'
import { packsFor } from '@/lib/sessions/sample-packs'

import { OfferViewed } from './OfferViewed'
import { SamplePacks } from './SamplePacks'
import { SessionRequestForm } from './SessionRequestForm'

interface OfferCopy {
  headline: string
  intro: string
  exampleTitle: string
  exampleIntro: string
  receive: { when: string; items: string[] }[]
  limits: string[]
  questions: { q: string; a: string }[]
}

const days = REPLY_WORKING_DAYS

const COPY: Record<SessionKey, OfferCopy> = {
  mentorship: {
    headline: 'Leave with a 30-day plan for moving into applied AI',
    intro:
      'For cloud architects, solution engineers, consultants and software engineers. Frank reads your situation before you meet, works through your question with you and writes the plan up afterwards.',
    exampleTitle: 'What you receive afterwards',
    exampleIntro: 'Two finished packs, so you can judge the work before you pay for it.',
    receive: [
      { when: 'Before', items: ['Frank reads your request and comes prepared on your question'] },
      { when: 'In the 45 minutes', items: ['Your question, worked through until you can act on it', 'An honest view of what to skip'] },
      {
        when: `Within ${days} working days after`,
        items: [
          'A 30-day roadmap in priority order',
          'Three to five resources, each opened and checked for your case',
          'One exercise or workflow Frank has run himself',
        ],
      },
    ],
    limits: [
      'Building your project or rewriting your CV for you',
      'Interview questions or inside information from any company',
      'A promise of a job, a raise or an interview',
      'Accredited coaching. Frank is an architect who mentors',
    ],
    questions: [
      {
        q: 'Do I need to know how to code?',
        a: 'You need to be comfortable around software. Three of the four target roles expect you to write some code, and the plan says how much for yours.',
      },
      {
        q: 'Can my employer pay?',
        a: 'Yes. Say so in your request and Frank makes the invoice out to the company.',
      },
    ],
  },
  strategy: {
    headline: 'Leave with a direction for one AI decision',
    intro:
      'For founders and technology leads who have to choose: build or buy, one agent or several, continue or stop. Bring one decision. Frank reviews it before you meet and puts the recommendation in writing.',
    exampleTitle: 'What you receive afterwards',
    exampleIntro: 'A finished pack, so you can judge the work before you pay for it.',
    receive: [
      { when: 'Before', items: ['Frank reads what you send and prepares the open questions'] },
      { when: 'In the 45 minutes', items: ['One decision, with its options and what each one costs you', 'The weakest assumption, named'] },
      {
        when: `Within ${days} working days after`,
        items: [
          'A recommended direction and what would change it',
          'The options you turned down, with reasons',
          'Next steps in order, and a relevant blueprint or template',
        ],
      },
    ],
    limits: [
      'Building, configuring or testing your system',
      'Research beyond the one decision you bring',
      'Legal, security-certification or compliance sign-off',
      'A guaranteed saving or return',
    ],
    questions: [
      {
        q: 'Can we sign a confidentiality agreement?',
        a: 'Ask in your request. Until something is signed, describe the system without client names or confidential figures.',
      },
      {
        q: 'What if we need more than one session?',
        a: 'Finish this one first. If the work needs a longer engagement, the architecture studio has its own scope and prices.',
      },
    ],
  },
}

const H2 = 'text-balance font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-white'
const TEXT_LINK = `rounded text-white underline decoration-white/40 underline-offset-4 hover:decoration-white ${FOCUS}`

export function SessionOfferPage({ session }: { session: SessionKey }) {
  const offer = SESSION_OFFERS[session]
  const copy = COPY[session]
  const other = SESSION_OFFERS[session === 'mentorship' ? 'strategy' : 'mentorship']
  return (
    <StudioShell current={offer.path} sessionsOpen>
      <OfferViewed session={session} />
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-14">
        <div>
          <h1 className="text-balance font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
            {copy.headline}
          </h1>
          <p className="mt-6 max-w-[58ch] text-lg leading-8 text-white/80">{copy.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#request" className={PRIMARY}>Request a session</a>
            <p className="leading-6 text-white">
              {formatSessionPrice(offer)}
              <span className="block text-sm text-white/70">{offer.minutes} minutes online, one to one</span>
            </p>
          </div>
        </div>
        <figure className="max-w-[17rem] sm:max-w-xs lg:max-w-none">
          <Image
            src="/images/portraits/frank-presenting-oracle-2025.jpg"
            alt="Frank Riemer speaking into a microphone on stage"
            width={1920}
            height={1440}
            priority
            sizes="(min-width: 1024px) 380px, 320px"
            className="aspect-[4/5] w-full rounded-[1.5rem] object-cover object-[24%_60%]"
          />
          <figcaption className="mt-3 text-sm leading-6 text-white/70">
            Frank Riemer, 2025, in his former role at Oracle. No endorsement is implied.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="example" className="mt-24">
        <h2 id="example" className={H2}>{copy.exampleTitle}</h2>
        <p className="mb-7 mt-3 max-w-[58ch] leading-7 text-white/80">{copy.exampleIntro}</p>
        <SamplePacks packs={packsFor(session)} />
      </section>

      <section className="mt-24 grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div>
          <h2 className={H2}>What is included</h2>
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {copy.receive.map((stage) => (
              <div key={stage.when} className="grid gap-2 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                <dt className="font-medium leading-7 text-[#e9d8b4]">{stage.when}</dt>
                <dd>
                  <ul className="space-y-1.5 leading-7 text-white/85">
                    {stage.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className={H2}>What is not</h2>
          <ul className="mt-6 space-y-3 leading-7 text-white/80">
            {copy.limits.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section id="request" aria-labelledby="request-title" className="mt-24 scroll-mt-28">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-14">
          <div>
            <h2 id="request-title" className={`${H2} mb-8`}>Request a session</h2>
            <SessionRequestForm session={session} />
          </div>
          <div className="space-y-7 leading-7 lg:pt-20">
            <div>
              <h3 className="font-medium text-white">How it works</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-white/80">
                <li>You send your question.</li>
                <li>Frank replies within {days} working days with a time, or says he is not the right person.</li>
                <li>You pay the invoice and the time is yours.</li>
                <li>Your pack arrives within {days} working days after the session.</li>
              </ol>
            </div>
            <div>
              <h3 className="font-medium text-white">Moving or cancelling</h3>
              <p className="mt-2 text-white/80">
                Tell Frank at least 24 hours before and you can move the session. If he cancels, or the pack does not
                arrive, you get your money back. For anything else the{' '}
                <Link href="/legal/refund" className={TEXT_LINK}>refund policy</Link> applies. Your legal rights as a
                consumer stay as they are.
              </p>
            </div>
            {copy.questions.map((item) => (
              <div key={item.q}>
                <h3 className="font-medium text-white">{item.q}</h3>
                <p className="mt-2 text-white/80">{item.a}</p>
              </div>
            ))}
            <p className="text-white/80">
              {session === 'mentorship' ? 'Deciding something for a company? ' : 'Is the question about your own career? '}
              <Link href={other.path} className={TEXT_LINK}>
                {session === 'mentorship' ? 'See the strategy session' : 'See the mentorship session'}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <p className="mt-20 text-sm leading-6 text-white/70">
        FrankX is an independent project and is not affiliated with, endorsed by or sponsored by Oracle.
      </p>
    </StudioShell>
  )
}

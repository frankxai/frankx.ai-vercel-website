'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { socialLinks } from '@/lib/social-links'
import { ArrowRight, CheckCircle2, Mail, MapPin, Users } from 'lucide-react'
import { LAB_OFFER } from '@/data/offers'
import { LAB } from '@/data/orchestrator-lab'
import { trackEvent } from '@/lib/analytics'
import { clearBrief, readBrief } from '@/lib/proposal/handoff'

/* ─── Ambient background ─── */
function StudioBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0" style={{ backgroundColor: '#0a0a0b' }} />
      <div
        className="absolute -right-40 top-1/3 h-[500px] w-[500px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(67,191,227,0.05) 0%, transparent 70%)',
          filter: 'blur(128px)',
        }}
      />
      <div
        className="absolute left-1/3 bottom-0 h-[400px] w-[800px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)',
          filter: 'blur(128px)',
        }}
      />
    </div>
  )
}

/* ─── Data ─── */
const services = [
  {
    title: 'AI Architecture Assessment',
    duration: '1 — 2 days',
    price: 'From EUR 3,000',
    description:
      'I review the AI you run today, the infrastructure under it and the goals it serves. You get the gaps and the order to fix them in.',
    deliverables: ['Current-state analysis', 'Gap assessment', 'Prioritized roadmap', 'Executive summary'],
    id: 'assessment',
  },
  {
    title: 'Architecture Sprint',
    duration: '1 — 2 weeks',
    price: 'From EUR 8,000',
    description:
      'I design the whole solution for one use case: the architecture, the technology choices, what it costs to run and how to build it.',
    deliverables: ['Solution architecture', 'Technology selection', 'Cost model', 'Implementation plan'],
    id: 'sprint',
  },
  {
    title: 'AI Practice Builder',
    duration: '4 — 8 weeks',
    price: 'From EUR 25,000',
    description:
      'We set up your own AI Center of Excellence: who approves what, patterns your teams reuse, training and the tools.',
    deliverables: ['Governance framework', 'Pattern library', 'Team training', 'Toolchain setup'],
    id: 'practice',
  },
  {
    title: 'Architecture Partner',
    duration: 'Monthly',
    price: 'From EUR 3,000/mo',
    description:
      'Architecture reviews, design sessions and coaching every month, for a team without its own AI Architect.',
    deliverables: ['Architecture reviews', 'Design sessions', 'Team coaching', 'Strategic guidance'],
    id: 'partner',
  },
  {
    title: 'AI Strategy Session',
    duration: '1 day',
    price: 'From EUR 5,000',
    description:
      'Hands-on workshop for a leadership team. You choose which uses of AI to fund first, and leave with an agreed plan.',
    deliverables: ['AI landscape briefing', 'Use case identification', 'Strategy alignment', 'Action plan'],
    id: 'session',
  },
]

const industries = [
  'Healthcare',
  'Automotive',
  'Financial Services',
  'Chemical / IP',
  'Telecom',
  'Energy',
  'Retail',
  'Public Sector',
]

const methodology = [
  { label: 'Discover', description: 'I learn who decides, what exists today and what cannot change.' },
  { label: 'Architect', description: 'I design the solution from patterns that have been tested, and price it.' },
  { label: 'Visualize', description: 'Diagrams everyone in the room can read and argue with.' },
  { label: 'Prototype', description: 'A small working version of the part most likely to fail.' },
  { label: 'Deliver', description: 'You get the final design and the documents to build from.' },
]

const evidence = [
  {
    title: 'A system tested with parts taken out',
    text: 'I ran an invoice system 18 times with everything in place and got 18 right answers. Without its memory it got 9. The data is there to download.',
    action: 'Open the benchmark',
    href: '/orchestrator-lab',
  },
  {
    title: 'Skills with their failures published',
    text: 'I tested seven of my own Claude Code skills. None has passed yet, and the page says so, next to the scores.',
    action: 'Read the test scores',
    href: '/skills',
  },
  {
    title: 'Research you can check',
    text: 'The architecture research behind this work, with its sources.',
    action: 'Browse the research',
    href: '/research',
  },
]

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0b]'
const BUTTON = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-base font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 disabled:opacity-60 ${FOCUS}`
const TEXT_LINK = `inline-flex min-h-11 items-center gap-2 rounded text-base font-medium text-emerald-300 transition-colors hover:text-emerald-200 ${FOCUS}`
const H2 = 'font-display text-3xl font-semibold tracking-[-0.03em] text-white [text-wrap:balance] sm:text-4xl'
const WRAP = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'

/* ─── Sections ─── */

function HeroSection() {
  return (
    <section className="pb-16 pt-28 md:pb-20 md:pt-36">
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center`}>
        <div className="max-w-3xl">
          <p className="text-base font-medium text-emerald-300">AI Architecture Studio</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-bold leading-[1.04] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-6xl">
            Get an AI architecture your team can build from
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
            I am Frank Riemer, an AI Architect. I review the system you have, or design the one you need, with the
            technology choices, a cost model and a plan to build it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#contact" className={BUTTON}>
              Describe your project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#engagements" className={TEXT_LINK}>
              See engagements and prices
            </a>
          </div>
        </div>

        <figure>
          <Image
            src="/images/portraits/frank-presenting-oracle-2025.jpg"
            alt="Frank Riemer on stage presenting the shift from static AI models to autonomous, AI-driven actions at an enterprise AI event"
            width={1920}
            height={1440}
            priority
            sizes="(max-width: 1023px) 100vw, 45vw"
            className="h-auto w-full rounded-2xl border border-white/10 object-cover"
          />
          <figcaption className="mt-3 text-base text-white/65">
            Presenting the shift from static AI models to autonomous agents, 2025.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function ServicesSection({ onAsk }: { onAsk: (id: string) => void }) {
  return (
    <section id="engagements" className="scroll-mt-20 border-t border-white/[0.08] py-20 md:py-24">
      <div className={WRAP}>
        <h2 className={H2}>Five engagements, each with a starting price</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-white/70">
          Not sure which one fits? Leave that open in the form and I will suggest one.
        </p>
        <ul className="mt-10 divide-y divide-white/[0.1] border-y border-white/[0.1]">
          {services.map((s) => (
            <li key={s.id} className="grid gap-x-12 gap-y-5 py-9 lg:grid-cols-[1fr_1.35fr_13rem]">
              <div>
                <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-white">{s.title}</h3>
                <p className="mt-2 text-base text-white/65">{s.duration}</p>
              </div>
              <div>
                <p className="text-base leading-7 text-white/75">{s.description}</p>
                <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-base text-white/75">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xl font-semibold text-white">{s.price}</p>
                <a
                  href="#contact"
                  onClick={() => onAsk(s.id)}
                  className={TEXT_LINK}
                >
                  Ask about this<span className="sr-only">: {s.title}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function OtherWaysSection({ labOpen }: { labOpen: boolean }) {
  return (
    <section className="border-t border-white/[0.08] py-20 md:py-24">
      <div className={`${WRAP} grid gap-12 ${labOpen ? 'lg:grid-cols-2' : ''}`}>
        {labOpen ? (
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">Rather build it yourself?</h2>
            <p className="mt-3 text-base leading-7 text-white/75">
              In the {LAB_OFFER.name} you build a system for one real job of your own, in six live weeks with me. It runs from{' '}
              {LAB.dates}, with ten seats at {LAB_OFFER.price}.
            </p>
            <Link href={LAB_OFFER.href} className={`mt-2 ${TEXT_LINK}`}>
              See the six weeks <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">Want the whole business set up?</h2>
          <p className="mt-3 text-base leading-7 text-white/75">
            The Foundry installs your site, the written rules your AI works by, a check on every claim before it is
            published, and a record of decisions. It is made for your brand and you own it. You apply first, and I take a
            small number each quarter.
          </p>
          <Link href="/foundry" className={`mt-2 ${TEXT_LINK}`}>
            Read the criteria <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}

function IndustriesSection() {
  return (
    <section className="border-t border-white/[0.08] py-16 md:py-20">
      <div className={`${WRAP} grid gap-8 lg:grid-cols-[0.6fr_1.4fr] lg:items-baseline`}>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">Industry expertise</h2>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {industries.map((industry) => (
            <li key={industry} className="text-base text-white/75">
              {industry}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function MethodologySection() {
  return (
    <section className="border-t border-white/[0.08] py-20 md:py-24">
      <div className={WRAP}>
        <h2 className={H2}>How an engagement runs</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-white/70">
          Five steps, drawn from the enterprise solution designs I contributed to.
        </p>
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {methodology.map((m, i) => (
            <li key={m.label} className="border-t border-white/[0.16] pt-4">
              <h3 className="text-xl font-semibold text-white">
                {i + 1}. {m.label}
              </h3>
              <p className="mt-2 text-base leading-7 text-white/75">{m.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function ProofPointsSection() {
  return (
    <section className="border-t border-white/[0.08] py-20 md:py-24">
      <div className={WRAP}>
        <h2 className={H2}>Work you can check before you write to me</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3">
          {evidence.map((item) => (
            <li key={item.href} className="border-t border-white/[0.16] pt-5">
              <h3 className="text-xl font-semibold leading-snug text-white">{item.title}</h3>
              <p className="mt-3 text-base leading-7 text-white/75">{item.text}</p>
              <Link href={item.href} className={`mt-2 ${TEXT_LINK}`}>
                {item.action}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ContactSection({ offerId, setOfferId }: { offerId: string; setOfferId: (id: string) => void }) {
  return (
    <section id="contact" className="scroll-mt-20 border-t border-white/[0.08] py-20 md:py-24">
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
        <div>
          <h2 className={H2}>Tell me what you are working on</h2>
          <ol className="mt-6 space-y-4 text-lg leading-8 text-white/75">
            <li>1. You describe the project in a few sentences.</li>
            <li>2. I reply within a few business days with questions, a time to talk, or a better route.</li>
            <li>3. If it fits, we agree the scope and the price before any work starts.</li>
          </ol>
          <ul className="mt-8 space-y-1 border-t border-white/[0.1] pt-6">
            <li>
              <a href="mailto:frank@frankx.ai" className={TEXT_LINK}>
                <Mail className="h-5 w-5" aria-hidden="true" />
                frank@frankx.ai
              </a>
            </li>
            <li>
              <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                <Users className="h-5 w-5" aria-hidden="true" />
                LinkedIn
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            <li className="flex min-h-11 items-center gap-2 text-base text-white/75">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Europe, remote first
            </li>
          </ul>
        </div>
        <InquiryForm offerId={offerId} setOfferId={setOfferId} />
      </div>
    </section>
  )
}

const FIELD =
  'mt-2 block w-full rounded-xl border border-white/20 bg-[#111413] px-4 py-3 text-base text-white placeholder:text-white/50 focus-visible:outline-none focus-visible:border-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-300/50'
const LABEL = 'block text-base font-medium text-white'
/** Not called "website": autofill puts a real address in a field with that name. */
const TRAP = 'leave_blank'

function InquiryForm({ offerId, setOfferId }: { offerId: string; setOfferId: (id: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const [ackSent, setAckSent] = useState(false)
  const [hasPlan, setHasPlan] = useState(false)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  // A visitor who comes from their plan finds the engagement chosen and the plan in the box.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const asked = new URLSearchParams(window.location.search).get('offer')
      if (asked && services.some((s) => s.id === asked)) setOfferId(asked)
      // Only a link from a proposal names an engagement. Other visits start with an empty box.
      const brief = asked ? readBrief() : ''
      if (brief && messageRef.current && !messageRef.current.value) {
        messageRef.current.value = brief
        setHasPlan(true)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [setOfferId])

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const value = (key: string) => String(data.get(key) ?? '').trim()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/studio-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: value('name'),
          email: value('email'),
          company: value('company'),
          message: value('message'),
          offerId,
          offer: services.find((s) => s.id === offerId)?.title ?? '',
          website: value(TRAP),
          consent: data.get('consent') === 'on',
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ackSent?: boolean; error?: string; code?: string }
      if (!res.ok) {
        const trap = form.elements.namedItem(TRAP)
        if (json.code === 'spam_check' && trap instanceof HTMLInputElement) trap.value = ''
        setError(json.error || 'That did not go through. Please try again or email frank@frankx.ai.')
        setStatus('idle')
        return
      }
      setAckSent(Boolean(json.ackSent))
      clearBrief()
      setStatus('done')
      trackEvent('studio_inquiry_sent', { offer: offerId || 'unsure' })
      requestAnimationFrame(() => doneRef.current?.focus())
    } catch {
      setError('The connection dropped. Your text is still here, so please try again.')
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div className="rounded-[1.75rem] border border-emerald-300/25 bg-emerald-300/[0.05] p-6 sm:p-9">
        <h3 ref={doneRef} tabIndex={-1} className="font-display text-2xl font-semibold text-white focus:outline-none">
          Your message is with me
        </h3>
        <p className="mt-3 text-base leading-7 text-white/75">
          {ackSent ? 'A copy is on its way to your inbox. ' : ''}I read every one myself and reply within a few business days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={send} className="space-y-6">
      <label className={LABEL}>
        What is it about?
        <select value={offerId} onChange={(e) => setOfferId(e.target.value)} className={`${FIELD} min-h-12`}>
          <option value="">I am not sure yet</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}, {s.price.replace('From', 'from')}
            </option>
          ))}
        </select>
      </label>
      <label className={LABEL}>
        Your project
        <textarea
          ref={messageRef}
          name="message"
          rows={hasPlan ? 12 : 5}
          aria-describedby={hasPlan ? 'plan-note' : undefined}
          required
          minLength={20}
          maxLength={3500}
          placeholder="What it should do, what you have today, where it is stuck…"
          className={FIELD}
        />
      </label>
      {hasPlan ? (
        <p id="plan-note" className="text-base leading-7 text-white/70">
          This is the plan you just made. Change anything, or add what I should know. Nothing is sent until you press send.
        </p>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2">
        <label className={LABEL}>
          Name
          <input name="name" type="text" required maxLength={200} autoComplete="name" className={FIELD} />
        </label>
        <label className={LABEL}>
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} className={FIELD} />
        </label>
      </div>
      <label className={LABEL}>
        Company (optional)
        <input name="company" type="text" maxLength={200} autoComplete="organization" className={FIELD} />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input name={TRAP} type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-white/75">
        <input name="consent" type="checkbox" required className="h-5 w-5 shrink-0 accent-emerald-400" />
        <span>
          Frank may store this to reply to me.{' '}
          <Link href="/privacy" className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200">
            Privacy
          </Link>
        </span>
      </label>
      {error ? (
        <p role="alert" className="text-base text-rose-300">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={status === 'sending'} className={`${BUTTON} w-full sm:w-auto`}>
        {status === 'sending' ? 'Sending…' : 'Send to Frank'}
      </button>
    </form>
  )
}

function FooterLinksSection() {
  const links = [
    { label: 'Research', href: '/research' },
    { label: 'Books', href: '/books' },
    { label: 'GenCreator', href: '/gencreator' },
    { label: 'Students', href: '/students' },
  ]

  return (
    <section className="py-16 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex min-h-11 items-center gap-1.5 rounded text-base text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              {l.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Main ─── */
export default function StudioClient({ labOpen }: { labOpen: boolean }) {
  const [offerId, setOfferId] = useState('')
  return (
    <>
      <StudioBackground />
      <main className="relative">
        <HeroSection />
        <ServicesSection onAsk={setOfferId} />
        <ProofPointsSection />
        <OtherWaysSection labOpen={labOpen} />
        <IndustriesSection />
        <MethodologySection />
        <ContactSection offerId={offerId} setOfferId={setOfferId} />
        <FooterLinksSection />
      </main>
    </>
  )
}

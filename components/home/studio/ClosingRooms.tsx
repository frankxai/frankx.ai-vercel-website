import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { EmailSignup } from '@/components/email-signup'
import { focusRing, heading, ink, primaryButton, shell, signal, soft, textLink } from './style'
import type { StudioFaq } from './types'

const rooms = [
  { href: '/tools', name: 'Tools', line: 'Free browser tools, including an AI ROI calculator and a strategy canvas' },
  { href: '/guides', name: 'Guides', line: 'Step-by-step guides to AI writing, image, video, voice and music tools' },
  { href: '/students', name: 'Students', line: 'Free AI courses from Anthropic, Google, MIT and others, in one list' },
  { href: '/watch', name: 'Watch', line: 'Selected lectures and talks, from Andrej Karpathy to 3Blue1Brown' },
  { href: '/mental-models', name: 'Mental models', line: 'Eight thinking models, each applied to AI architecture' },
  { href: '/design-lab', name: 'Design Lab', line: 'AI coding agents compared on the same design brief' },
  { href: '/lab', name: 'The lab', line: 'InfoGenius, which researches a topic and draws the infographic' },
  { href: '/ecosystem', name: 'The ecosystem', line: 'The systems behind FrankX, grouped by purpose' },
  { href: '/map', name: 'The map', line: 'Public repositories, and skill packs you can install' },
]

export function MoreRooms() {
  return (
    <section
      data-home-section="more"
      aria-labelledby="studio-more"
      className="border-t border-white/10 bg-[#0a0a0b] py-20 sm:py-28"
    >
      <div className={`${shell} flex flex-col gap-10`}>
        <h2 id="studio-more" className={heading}>
          Tools, courses and research
        </h2>
        <ul className="grid gap-x-12 border-t border-white/15 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.href} className="border-b border-white/15">
              <Link href={room.href} className={`group flex h-full flex-col gap-1 py-5 ${focusRing}`}>
                <span className={`font-serif text-2xl ${ink} underline-offset-4 group-hover:underline`}>{room.name}</span>
                <span className={`text-[17px] leading-relaxed ${soft}`}>{room.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function FounderInvitation() {
  return (
    <section
      data-home-section="founders"
      aria-labelledby="studio-founders"
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#0a0a0b] pb-20 pt-[19rem] sm:pt-[26rem] lg:py-36"
    >
      {/* Above the words on a phone, beside them on a wide screen, so nobody's face sits behind text. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[22rem] sm:h-[30rem] lg:left-[38%] lg:h-full">
        <Image
          src="/images/flagship-preview/brass-wireframe-studio.png"
          alt="Mini Frank at his workbench at night with a white robot holding a camera and a red lobster holding a glass pyramid"
          fill
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="object-cover object-[62%_40%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,#0a0a0b_0%,rgba(10,10,11,0)_45%)] lg:bg-[linear-gradient(90deg,#0a0a0b_0%,rgba(10,10,11,0)_38%),linear-gradient(to_top,#0a0a0b_0%,rgba(10,10,11,0)_22%,rgba(10,10,11,0)_80%,#0a0a0b_100%)]"
        />
      </div>
      <div className={`${shell} flex flex-col gap-10`}>
        <div className="flex max-w-xl flex-col gap-6">
          <h2 id="studio-founders" className={heading}>
            AI architecture for founders
          </h2>
          <p className={`text-pretty text-lg leading-relaxed ${soft} sm:text-xl`}>
            I design and build AI systems inside founders&apos; businesses: the site, the agents, the business memory and
            the quality checks. Before FrankX I built AI Center of Excellence frameworks for enterprise customers.
            Build Your AI Team starts with a clear audit of what holds the company back, and the Founder Stack Map is a
            private four-minute first step across five areas.
          </p>
          <div className="flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
            <Link href="/founder-stack" className={`${primaryButton} w-full sm:w-auto`}>
              Founder Stack Map <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href="/start" className={textLink}>
              Ways to work together
            </Link>
          </div>
        </div>
        <div className="flex max-w-xl flex-col gap-2 border-t border-white/15 pt-7">
          <Link href="/founders-circle" className={`${textLink} w-fit font-serif text-2xl`}>
            Founder&apos;s Circle <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <p className={`text-[17px] leading-relaxed ${soft}`}>
            Four hours of my time each quarter for decisions on architecture, product and AI, with a written brief. By
            application, and I read each one myself.
          </p>
        </div>
        <p className={`max-w-xl text-base leading-relaxed ${soft}`}>
          Independent project by former Oracle AI Architect Frank Riemer. Not affiliated with, endorsed by, or sponsored by
          Oracle.
        </p>
      </div>
    </section>
  )
}

export function StudioLetters() {
  return (
    <section
      data-home-section="letters"
      aria-labelledby="studio-letters"
      className="border-t border-white/10 bg-[radial-gradient(70%_60%_at_25%_50%,#0c1f19_0%,#0a0a0b_78%)] py-20 sm:py-28"
    >
      <div className={`${shell} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <div className="flex flex-col gap-5">
          <h2 id="studio-letters" className={heading}>
            The FrankX newsletter
          </h2>
          <p className={`max-w-lg text-pretty text-lg leading-relaxed ${soft}`}>
            New reference architectures, monographs, book chapters and music.
          </p>
        </div>
        <EmailSignup
          listType="newsletter"
          source="homepage-studio"
          placeholder="your@email.com"
          buttonText="Subscribe"
          compact
          className="[&_button]:bg-[#6ee7b7] [&_button]:text-[#04140e] [&_button:hover]:bg-[#86efac]"
        />
      </div>
    </section>
  )
}

export function StudioQuestions({ faqs }: { faqs: StudioFaq[] }) {
  return (
    <section
      data-home-section="questions"
      aria-labelledby="studio-questions"
      className="border-t border-white/10 bg-[#0a0a0b] py-20 sm:py-28"
    >
      <div className={`${shell} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <h2 id="studio-questions" className={`${heading} lg:col-span-4`}>
          Questions about FrankX
        </h2>
        <div className="border-t border-white/15 lg:col-span-8">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-white/15">
              <summary
                className={`flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl ${ink} [&::-webkit-details-marker]:hidden ${focusRing}`}
              >
                {faq.question}
                <Plus
                  className={`h-5 w-5 shrink-0 ${signal} transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none`}
                  aria-hidden="true"
                />
              </summary>
              <p className={`max-w-2xl pb-7 text-[17px] leading-relaxed ${soft}`}>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

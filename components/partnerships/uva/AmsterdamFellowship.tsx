'use client'

import Image from 'next/image'
import { ArrowDown, ArrowRight, ArrowUpRight, Printer } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { amsterdam, directions, introduction, invitation, learning, stills, work } from '@/content/partnerships/proposals/uva-rec-impact-salon'
import s from './salon.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Direction C, the Amsterdam Salon: paper, type and a real photograph carry the page.
// Two full-bleed stills from direction A mark the turns into the research and the invitation.
// Text is visible on first paint; the only motion is each still settling as it enters.
export default function AmsterdamFellowship({ launch, intake }: { launch: ReactNode; intake: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-still] img').forEach(image => {
        gsap.fromTo(image, { scale: 1.06 }, { scale: 1, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: image, start: 'top 85%', once: true } })
      })
    })
    return () => media.revert()
  }, { scope: root })

  return <div className={s.salon} ref={root}>
    <div className={s.wrap}>
      <header className={s.masthead}>
        <span>Frank Riemer</span>
        <span>{amsterdam.notice}</span>
        <button type="button" onClick={() => window.print()} aria-label="Print a one-page summary"><Printer size={16} aria-hidden="true" /></button>
      </header>

      <section id="opening" className={s.opening} aria-labelledby="salon-title">
        <h1 id="salon-title">{amsterdam.title[0]} <em>{amsterdam.title[1]}</em></h1>
        <aside>
          <p className={s.kicker}>{amsterdam.eyebrow}</p>
          <p>{amsterdam.copy}</p>
          <p className={s.signature}>Frank Riemer</p>
          <div className={s.actions}>
            <a href="#research" className={s.primary}>Read the three questions <ArrowDown size={16} aria-hidden="true" /></a>
            <a href="#conversation" className={s.text}>Write to me</a>
          </div>
        </aside>
      </section>

      <section id="introduction" className={s.portrait} aria-label="About Frank Riemer">
        <figure>
          <Image src={introduction.image} alt={introduction.alt} width={960} height={720} sizes="(max-width: 860px) 100vw, 40vw" />
          <figcaption>{introduction.caption}</figcaption>
        </figure>
        <div>
          <p className={s.lead}>{introduction.lead}</p>
          <p className={s.small}>{introduction.credentials}</p>
        </div>
      </section>
    </div>

    <figure className={s.still} data-still>
      <Image src={stills.research.image} alt={stills.research.alt} fill sizes="100vw" />
      <figcaption><span>{stills.research.line}</span><small>{stills.caption}</small></figcaption>
    </figure>

    <div className={s.wrap}>
      <section id="research" className={s.research} aria-labelledby="research-title">
        <h2 id="research-title" className={s.kicker}>Three research directions</h2>
        <ol>{directions.map(item => <li key={item.id}>
          <span className={s.numeral} aria-hidden="true">{item.numeral}</span>
          <div>
            <h3>{item.question}</h3>
            <p className={s.small}>{item.title}</p>
            <details>
              <summary>Read the proposal</summary>
              <dl>{item.proposal.map(part => <div key={part.label}><dt>{part.label}</dt><dd>{part.text}</dd></div>)}</dl>
            </details>
          </div>
        </li>)}</ol>
      </section>

      <section id="learning" className={s.learning} aria-labelledby="learning-title">
        <h2 id="learning-title">{learning.title[0]} <em>{learning.title[1]}</em></h2>
        <div className={s.signatureFormat}>
          <p className={s.kicker}>The signature session</p>
          <h3>{learning.signature.name}</h3>
          <p>{learning.signature.text}</p>
          <a href={learning.signature.link.url} target="_blank" rel="noopener noreferrer">{learning.signature.link.label} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a>
        </div>
        <ul className={s.formats}>{learning.formats.map(item => <li key={item.name}><h3>{item.name}</h3><p>{item.text}</p></li>)}</ul>
      </section>

      <section id="work" className={s.work} aria-labelledby="work-title">
        <h2 id="work-title" className={s.kicker}>The work behind it</h2>
        <ul>{work.map(item => <li key={item.what}><span>{item.when}</span><a href={item.url} target="_blank" rel="noopener noreferrer">{item.what} <ArrowUpRight size={15} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a></li>)}</ul>
      </section>
    </div>

    <section className={s.invitation} data-still aria-labelledby="invitation-title">
      <Image src={stills.invitation.image} alt={stills.invitation.alt} fill sizes="100vw" />
      <div className={`${s.panel} liquid-glass`}>
        <h2 id="invitation-title">{invitation.title}</h2>
        <p>{invitation.text}</p>
        <div className={s.actions}><a href="#conversation" className={s.primaryLight}>Write to Frank <ArrowRight size={16} aria-hidden="true" /></a><span className={s.launch}>{launch}</span></div>
      </div>
      <small>{stills.caption}</small>
    </section>

    <section id="conversation" className={s.conversation} aria-label="Write to Frank">{intake}</section>
  </div>
}

'use client'

import Image from 'next/image'
import { ArrowDown, ArrowRight, Check, CircleDashed } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { amsterdam, openings, studioStrands } from '@/content/partnerships/proposals/uva-rec-impact'
import { fellowshipUrl } from '@/content/partnerships/university-collaboration'
import FrontierQuestion from './FrontierQuestion'
import s from './academia.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function AmsterdamFellowship({ launch }: { launch: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-hero-art]', { scale: 1.1, duration: 2.2, ease: 'power2.out' }, 0)
        .from('[data-hero-line]', { yPercent: 110, duration: 1.05, stagger: 0.12 }, 0.15)
        .from('[data-hero-fade]', { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.1 }, 0.7)
      gsap.to('[data-hero-art]', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
        gsap.from(element, { autoAlpha: 0, y: 32, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 86%', once: true } })
      })
    })
    return () => media.revert()
  }, { scope: root })

  return <div className={`${s.page} ${s.amsterdam}`} ref={root}>
    <section id="opportunity" className={s.hero} data-hero aria-labelledby="amsterdam-title">
      <div className={s.heroArt} data-hero-art><Image src={amsterdam.image} alt={amsterdam.alt} fill priority sizes="100vw" /></div>
      <div className={s.heroInner}>
        <p className={s.kicker} data-hero-fade><span className={s.rule} aria-hidden="true" />{amsterdam.eyebrow}</p>
        <h1 id="amsterdam-title">{amsterdam.title.map((line, i) => <span key={line} className={s.lineMask}><span data-hero-line>{i === 1 ? <em>{line}</em> : line}</span></span>)}</h1>
        <p className={s.heroCopy} data-hero-fade>{amsterdam.copy}</p>
        <div className={s.actions} data-hero-fade>
          <a href="#studio" className={s.cta}>See the agenda <ArrowDown size={16} aria-hidden="true" /></a>
          <a href="#conversation" className={s.ghost}>Work on something together</a>
        </div>
      </div>
      <p className={s.heroCaption}>{amsterdam.caption}</p>
    </section>

    <section className={`${s.section} ${s.ivory}`} aria-labelledby="ledger-title">
      <header className={s.head} data-reveal><p className={s.kicker}><span className={s.rule} aria-hidden="true" />Where things stand</p>
        <h2 id="ledger-title">One thing is settled. <em>The rest is an invitation.</em></h2></header>
      <div className={s.ledger}>
        <div data-reveal><h3><Check size={18} aria-hidden="true" /> Confirmed</h3><ul>{amsterdam.confirmed.map(text => <li key={text}>{text}</li>)}</ul>
          <a href={fellowshipUrl} target="_blank" rel="noopener noreferrer">The official fellowship programme <ArrowRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a></div>
        <div data-reveal><h3><CircleDashed size={18} aria-hidden="true" /> Proposed, not yet agreed</h3><ul>{amsterdam.proposed.map(text => <li key={text}>{text}</li>)}</ul></div>
      </div>
    </section>

    <section id="studio" className={s.section} aria-labelledby="studio-title">
      <header className={s.head} data-reveal><p className={s.kicker}><span className={s.rule} aria-hidden="true" />A proposal for the fellowship</p>
        <h2 id="studio-title">The Amsterdam <em>Intelligence Studio.</em></h2>
        <p>A working name for six strands I would like to try during the fellowship. It is an idea on paper: no room, budget or programme has been approved. Each strand starts with one small step someone at the university would have to want.</p></header>
      <ol className={s.strands}>{studioStrands.map((item, i) => <li key={item.id} data-reveal>
        <span className={s.count}>{String(i + 1).padStart(2, '0')}</span>
        <h3>{item.name}</h3><p>{item.text}</p>
        <p className={s.first}><span>A first step</span>{item.first}</p>
      </li>)}</ol>
    </section>

    <FrontierQuestion compact action={<a href="#possibilities" className={s.cta}>See the three study designs <ArrowDown size={16} aria-hidden="true" /></a>} />

    <section id="openings" className={`${s.section} ${s.ivory}`} aria-labelledby="openings-title">
      <header className={s.head} data-reveal><p className={s.kicker}><span className={s.rule} aria-hidden="true" />Ways to work together</p>
        <h2 id="openings-title">Bring a question, a course <em>or a problem.</em></h2>
        <p>Guest lectures are arranged by the professor who owns the course. Research is led by an academic. I bring the engineering, the working files and the time.</p></header>
      <div className={s.openings} role="table" aria-label="Ways to work together">
        {openings.map(item => <div role="row" key={item.who} data-reveal><strong role="cell">{item.who}</strong><p role="cell">{item.ask}</p><p role="cell">{item.need}</p></div>)}
      </div>
      <div className={s.journeyActions}><a href="#conversation" className={s.ctaDark}>Start a conversation <ArrowRight size={16} aria-hidden="true" /></a><a className={s.quietDark} href="#possibilities">Read the research agenda <ArrowDown size={15} aria-hidden="true" /></a><span className={s.launch}>{launch}</span></div>
    </section>
  </div>
}

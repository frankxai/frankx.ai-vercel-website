'use client'

import Image from 'next/image'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { amsterdam, band, horizon, initiatives, introduction } from '@/content/partnerships/proposals/uva-rec-impact'
import { fellowshipUrl } from '@/content/partnerships/university-collaboration'
import s from './academia.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function AmsterdamFellowship({ launch }: { launch: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  // One slow move on the page: the hero photograph settling. Everything else is quick and runs once.
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power2.out' } })
        .from('[data-hero-art]', { scale: 1.05, duration: 1.2 }, 0)
        .from('[data-hero-line]', { yPercent: 100, duration: 0.4, stagger: 0.05 }, 0.05)
        .from('[data-hero-fade]', { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.04 }, 0.2)
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
        gsap.from(element, { autoAlpha: 0, y: 14, duration: 0.5, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 94%', once: true } })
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
          <a href="#initiatives" className={s.cta}>See the three initiatives <ArrowDown size={16} aria-hidden="true" /></a>
          <a href="#conversation" className={s.ghost}>Book a conversation</a>
        </div>
      </div>
      <p className={s.heroCaption}>{amsterdam.caption}</p>
    </section>

    <section id="introduction" className={`${s.section} ${s.ivory}`} aria-labelledby="introduction-title">
      <div className={s.intro}>
        <div data-reveal>
          <h2 id="introduction-title">{introduction.title[0]} <em>{introduction.title[1]}</em></h2>
          {introduction.paragraphs.map(text => <p key={text}>{text}</p>)}
        </div>
        <figure data-reveal>
          <Image src={introduction.image} alt={introduction.alt} width={960} height={720} sizes="(max-width: 900px) 100vw, 40vw" />
          <figcaption>{introduction.caption}</figcaption>
        </figure>
      </div>
    </section>

    <section id="status" className={s.section} aria-labelledby="status-title">
      <header className={s.head} data-reveal>
        <h2 id="status-title">Under way <em>in Amsterdam.</em></h2></header>
      <div className={s.ledger}>
        <div data-reveal><h3>Done or agreed</h3><ul>{amsterdam.confirmed.map(text => <li key={text}>{text}</li>)}</ul>
          <a href={fellowshipUrl} target="_blank" rel="noopener noreferrer">The fellowship programme on uva.nl <ArrowRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a></div>
        <div data-reveal><h3>Proposed next</h3><ul>{amsterdam.proposed.map(text => <li key={text}>{text}</li>)}</ul>
          <p className={s.ledgerNote}>{amsterdam.privacy}</p></div>
      </div>
    </section>

    <section id="initiatives" className={`${s.section} ${s.ivory}`} aria-labelledby="initiatives-title">
      <header className={s.head} data-reveal>
        <h2 id="initiatives-title">Three initiatives <em>for Amsterdam.</em></h2>
        <p>Each starts with one session a course lead or programme manager can approve this month.</p></header>
      <ol className={s.initiatives}>{initiatives.map((item, i) => <li key={item.id} data-reveal data-agreed={item.agreed}>
        <span className={s.initiativeNumber} aria-hidden="true">{i + 1}</span>
        <div><h3>{item.name}</h3><p>{item.text}</p>
        <dl><dt>{item.agreed ? 'First step, agreed' : 'First step, proposed'}</dt><dd>{item.first}</dd></dl></div>
        <figure><Image src={item.image} alt={item.alt} fill sizes="(max-width: 900px) 100vw, 34vw" /></figure>
      </li>)}</ol>
    </section>

    <section className={s.band} aria-labelledby="band-title">
      <Image src={band.image} alt={band.alt} fill sizes="100vw" />
      <h2 id="band-title" data-reveal>{band.line[0]} <em>{band.line[1]}</em></h2>
      <p>{band.caption}</p>
    </section>

    <section id="horizon" className={s.section} aria-labelledby="horizon-title">
      <header className={s.head} data-reveal>
        <h2 id="horizon-title">Ninety days, <em>then six months.</em></h2>
        <p>{horizon.note}</p></header>
      <div className={s.horizon}>
        <div data-reveal><h3>In the first 90 days</h3><ol>{horizon.ninety.map(text => <li key={text}>{text}</li>)}</ol></div>
        <div data-reveal><h3>By six months, if those go well</h3><ol>{horizon.sixMonths.map(text => <li key={text}>{text}</li>)}</ol></div>
      </div>
      <div className={s.journeyActions}><a href="#conversation" className={s.cta}>Plan a session with me <ArrowRight size={16} aria-hidden="true" /></a><span className={s.launchDark}>{launch}</span></div>
    </section>
  </div>
}

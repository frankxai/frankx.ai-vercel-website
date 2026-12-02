'use client'

import Image from 'next/image'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { amsterdam, band, initiatives, introduction, roadmap, value } from '@/content/partnerships/proposals/uva-rec-impact'
import s from './academia.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Surfaces use the site's shared liquid-glass classes from lib/liquid/liquid.css.
const glass = 'liquid-glass liquid-glass--interactive'

export default function AmsterdamFellowship({ launch }: { launch: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  // One slow move on the page: the hero photograph settling. Everything else is quick and runs once.
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power2.out' } })
        .from('[data-hero-art]', { scale: 1.05, duration: 1.2 }, 0)
        .from('[data-hero-line]', { yPercent: 100, duration: 0.4, stagger: 0.05 }, 0.05)
        .from('[data-hero-fade]', { opacity: 0, y: 10, duration: 0.3, stagger: 0.04 }, 0.2)
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
        gsap.from(element, { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 94%', once: true } })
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
      <dl id="status" className={`${s.facts} liquid-glass`} data-hero-fade>{amsterdam.facts.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      <p className={s.heroCaption}>{amsterdam.caption}</p>
    </section>

    <section id="value" className={s.section} aria-labelledby="value-title">
      <header className={s.head} data-reveal>
        <h2 id="value-title">{value.title[0]} <em>{value.title[1]}</em></h2>
        <p>{value.lead}</p></header>
      <div className={s.trio}>{value.groups.map(item => <article key={item.who} className={`${s.glassCard} ${glass}`} data-reveal>
        <p className={s.cardLabel}>{item.who}</p>
        <h3>{item.line}</h3>
        <p>{item.text}</p>
      </article>)}</div>
    </section>

    <section id="initiatives" className={`${s.section} ${s.tight}`} aria-labelledby="initiatives-title">
      <header className={s.head} data-reveal>
        <h2 id="initiatives-title">Three initiatives <em>for Amsterdam.</em></h2>
        <p>{amsterdam.scope}</p></header>
      <ol className={s.trio}>{initiatives.map((item, i) => <li key={item.id} className={`${s.glassCard} ${s.initiative} ${glass}`} data-reveal>
        <figure><Image src={item.image} alt={item.alt} fill sizes="(max-width: 900px) 100vw, 30vw" /><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span></figure>
        <div>
          <h3>{item.name}</h3>
          <p>{item.text}</p>
          <p className={s.session} data-agreed={item.agreed}><span>{item.agreed ? 'Confirmed' : 'Proposed first session'}</span>{item.first}</p>
        </div>
      </li>)}</ol>
    </section>

    <section className={s.band} aria-labelledby="band-title">
      <Image src={band.image} alt={band.alt} fill sizes="100vw" />
      <h2 id="band-title" data-reveal>{band.line[0]} <em>{band.line[1]}</em></h2>
      <p>{band.caption}</p>
    </section>

    <section id="horizon" className={s.section} aria-labelledby="horizon-title">
      <header className={s.head} data-reveal>
        <h2 id="horizon-title">{roadmap.title[0]} <em>{roadmap.title[1]}</em></h2>
        <p>{roadmap.lead}</p></header>
      <ol className={s.roadmap}>{roadmap.phases.map(phase => <li key={phase.name} className={`${s.glassCard} ${glass}`} data-reveal>
        <p className={s.cardLabel}>{phase.when}</p>
        <h3>{phase.name}</h3>
        <ul>{phase.items.map(text => <li key={text}>{text}</li>)}</ul>
      </li>)}</ol>
    </section>

    <section id="introduction" className={`${s.section} ${s.tight}`} aria-labelledby="introduction-title">
      <div className={`${s.intro} ${s.introDark}`}>
        <div data-reveal>
          <h2 id="introduction-title">{introduction.title[0]} <em>{introduction.title[1]}</em></h2>
          {introduction.paragraphs.map(text => <p key={text}>{text}</p>)}
          <div className={s.journeyActions}><a href="#conversation" className={s.cta}>Plan a session with me <ArrowRight size={16} aria-hidden="true" /></a><span className={s.launchDark}>{launch}</span></div>
        </div>
        <figure className="liquid-glass" data-reveal>
          <Image src={introduction.image} alt={introduction.alt} width={960} height={720} sizes="(max-width: 900px) 100vw, 40vw" />
          <figcaption>{introduction.caption}</figcaption>
        </figure>
      </div>
    </section>
  </div>
}

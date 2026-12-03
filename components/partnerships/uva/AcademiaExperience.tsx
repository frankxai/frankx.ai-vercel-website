'use client'

import Image from 'next/image'
import { ArrowDown, ArrowRight, ArrowUpRight, Calendar, Mail, Play, Printer, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import type { AudienceId } from '@/content/partnerships/university-collaboration'
import { universityProgrammes, type UniversityProgramme } from '@/content/partnerships/university-programmes'
import { capabilities, charter, closing, experiences, family, hero, journeys, keynote, library, manifesto, milestones, relationLabel, ventures, type Experience } from '@/content/partnerships/university-experience'
import { MEET_AND_GROW_URL } from '@/lib/cta-links'
import { trackEvent } from '@/lib/analytics'
import { Standards } from './CampusRoutes'
import FrontierQuestion from './FrontierQuestion'
import s from './academia.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const programmeOf = (id: UniversityProgramme['id']) => universityProgrammes.find(item => item.id === id)!

export function HostBrief({ selected }: { selected: UniversityProgramme }) {
  return <>
    <header><span>Frank Riemer · Starlight Intelligence</span><span>Programme brief</span></header>
    <h1>{selected.name}</h1><p><strong>{selected.format} · {selected.fee}</strong></p><p>{selected.session}</p>
    <h2>Participants</h2><p>{selected.audience}</p><h2>What you take away</h2><p>{selected.output}</p>
    <h2>Host preparation</h2><p>{selected.host}</p><h2>Budget owner</h2><p>{selected.buyer}</p>
    <h2>Booking</h2><p>Fees are indicative. A booking is agreed in a written scope. Send your preferred dates, delivery location and course context to frank@frankx.ai. The written quote confirms scope, fees, applicable tax, travel and recording rights.</p>
    <footer>frankx.ai/partnerships/universities?programme={selected.id} · Independent teaching by Frank Riemer.</footer>
  </>
}

type Props = {
  selected: UniversityProgramme
  onSelect: (programme: UniversityProgramme, anchor?: string) => void
  onRoute: (programme: UniversityProgramme | undefined, audience?: AudienceId) => void
  intake: ReactNode
  research: ReactNode
  presentation: ReactNode
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className={s.kicker}><span className={s.rule} aria-hidden="true" />{children}</p>
}

function Mark({ logo, name }: { logo: string | null; name: string }) {
  return <span className={s.mark} aria-hidden="true">{logo ? <Image src={logo} alt="" width={24} height={24} unoptimized /> : name.slice(0, 1)}</span>
}

function ExperienceDetail({ item, onClose, onLeave, onCommission }: { item: Experience; onClose: () => void; onLeave: () => void; onCommission: () => void }) {
  return <div className={s.sheet}>
    <button type="button" className={s.close} onClick={onClose} aria-label="Close"><X size={20} /></button>
    <div className={s.sheetArt}><Image src={item.image} alt={item.alt} fill sizes="(max-width: 900px) 100vw, 960px" /></div>
    <div className={s.sheetBody}>
      <Kicker>{item.line}</Kicker>
      <h3 id="experience-title">{item.name}</h3>
      <p className={s.sheetLead}>{item.lead}</p>
      <div className={s.sheetGrid}>
        <section><h4>What people leave with</h4><ul>{item.outcomes.map(text => <li key={text}>{text}</li>)}</ul></section>
        <section><h4>Projects we could run</h4><ul>{item.projects.map(text => <li key={text}>{text}</li>)}</ul></section>
        <section><h4>On the table</h4><p className={s.chips}>{item.technologies.map(name => <span key={name}>{name}</span>)}</p>
          <h4>Read first</h4><ul className={s.links}>{item.resources.map(link => <li key={link.href}><a href={link.href} onClick={link.href.startsWith('#') ? onLeave : undefined}>{link.label} <ArrowRight size={14} aria-hidden="true" /></a></li>)}</ul></section>
        <section><h4>Formats</h4><ul className={s.formats}>{item.formats.map(id => { const p = programmeOf(id); return <li key={id}><span><strong>{p.name}</strong>{p.format}</span><em>{p.fee}</em></li> })}</ul></section>
      </div>
      <div className={s.sheetFoot}><button type="button" className={s.cta} onClick={onCommission}>{item.cta.label} <ArrowRight size={16} aria-hidden="true" /></button><a className={s.quiet} href={MEET_AND_GROW_URL}><Calendar size={16} aria-hidden="true" /> Book a planning call</a></div>
    </div>
  </div>
}

export default function AcademiaExperience({ selected, onSelect, onRoute, intake, research, presentation }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const fees = useRef<HTMLDetailsElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [open, setOpen] = useState<Experience | null>(null)
  const [capability, setCapability] = useState(0)
  const [shelf, setShelf] = useState(0)
  const [journey, setJourney] = useState(0)
  const activeJourney = journeys[journey]
  const journeyProgramme = activeJourney.programme ? programmeOf(activeJourney.programme) : undefined

  // Reveal choreography. Nothing here runs under reduced motion: the page is complete as rendered.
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

  useEffect(() => {
    function openLinked() {
      const linked = ['#formats', '#programme-scope', '#programmes'].includes(window.location.hash) || new URLSearchParams(window.location.search).has('programme')
      if (!linked || !fees.current) return
      fees.current.open = true
      // The old #programme-scope link pointed at the selected programme's brief, so land there.
      if (window.location.hash === '#programme-scope') requestAnimationFrame(() => document.getElementById('programme-scope')?.scrollIntoView({ block: 'start' }))
    }
    openLinked()
    window.addEventListener('hashchange', openLinked)
    return () => window.removeEventListener('hashchange', openLinked)
  }, [])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  function openExperience(item: Experience, trigger: HTMLElement) {
    opener.current = trigger
    setOpen(item)
    trackEvent('university_experience_open', { experience: item.id })
  }
  // Focus the opener after the dialog has closed; while it is open the rest of the page is inert.
  function closeExperience() { const target = opener.current; setOpen(null); requestAnimationFrame(() => target?.focus()) }
  function commission(programme: UniversityProgramme | undefined, audience: AudienceId | undefined, source: string) {
    trackEvent('university_commission_start', { source, programme: programme?.id ?? 'open' })
    setOpen(null)
    onRoute(programme, audience)
  }

  return <div className={s.page} ref={root}>
    {/* Fragments from the previous edition of this page, kept so saved links still land. */}
    <span id="opportunity" className={s.anchor} />
    <section className={s.hero} data-hero aria-labelledby="academia-title">
      <div className={s.heroArt} data-hero-art><Image src={hero.image} alt={hero.alt} fill priority sizes="100vw" /></div>
      <div className={s.heroInner}>
        <p className={s.kicker} data-hero-fade><span className={s.rule} aria-hidden="true" />{hero.eyebrow}</p>
        <h1 id="academia-title">{hero.title.map((line, i) => <span key={line} className={s.lineMask}><span data-hero-line>{i === hero.title.length - 1 ? <em>{line}</em> : line}</span></span>)}</h1>
        <p className={s.heroCopy} data-hero-fade>{hero.copy}</p>
        <div className={s.actions} data-hero-fade>
          <a href="#experiences" className={s.cta}>Explore the experiences <ArrowDown size={16} aria-hidden="true" /></a>
          <a href="#campus" className={s.ghost}>Bring Starlight to your campus</a>
          {hero.film && <a href={hero.film.src} className={s.quiet}><Play size={16} aria-hidden="true" /> Watch the film</a>}
        </div>
      </div>
      <p className={s.heroCaption}>{hero.caption}</p>
    </section>

    <nav className={s.nav} aria-label="On this page"><div>
      <a href="#experiences">Experiences</a><a href="#keynote">Keynote</a><a href="#frontier">Research</a><a href="#technology">Technology</a><a href="#library">Library</a><a href="#frank">Founder</a><a href="#campus">Your campus</a>
    </div></nav>

    <section id="proposition" className={`${s.section} ${s.manifesto}`} aria-labelledby="proposition-title">
      <header className={s.head} data-reveal><Kicker>{manifesto.kicker}</Kicker><h2 id="proposition-title">{manifesto.title[0]} <em>{manifesto.title[1]}</em></h2></header>
      <figure className={s.manifestoArt}><Image src={manifesto.image} alt={manifesto.alt} fill sizes="100vw" /><figcaption>{manifesto.caption}</figcaption></figure>
      <div className={s.manifestoBody}>
        <div className={s.manifestoLead} data-reveal>{manifesto.lead.map(text => <p key={text}>{text}</p>)}</div>
        <ol className={s.principles}>{manifesto.principles.map((item, i) => <li key={item.name} data-reveal><span className={s.count}>{String(i + 1).padStart(2, '0')}</span><h3>{item.name}</h3><p>{item.text}</p></li>)}</ol>
      </div>
    </section>

    <span id="teaching-path" className={s.anchor} />
    <section id="experiences" className={s.section} aria-labelledby="experiences-title">
      <header className={s.head} data-reveal><Kicker>Five signature experiences</Kicker><h2 id="experiences-title">Intelligence meets <em>imagination.</em></h2>
        <p>Each one is a room people walk into with an idea and leave with something made. Open any of them for outcomes, example projects, the tools on the table and the formats it comes in.</p></header>
      <ol className={s.experiences}>{experiences.map((item, i) => <li key={item.id} className={s.experience}>
        <button type="button" className={s.experienceArt} onClick={event => openExperience(item, event.currentTarget)} aria-label={`Open ${item.name}`}>
          {item.preview ? <video src={item.preview} poster={item.image} muted loop playsInline preload="none" /> : <Image src={item.image} alt="" fill sizes="(max-width: 900px) 100vw, 58vw" />}
        </button>
        <div className={s.experienceCopy} data-reveal>
          <span className={s.count}>{String(i + 1).padStart(2, '0')}</span>
          <h3>{item.name}</h3><p className={s.line}>{item.line}</p><p>{item.lead}</p>
          <button type="button" className={s.textLink} onClick={event => openExperience(item, event.currentTarget)}>Open the experience <ArrowRight size={15} aria-hidden="true" /></button>
        </div>
      </li>)}</ol>
    </section>

    <section id="keynote" className={s.keynote} aria-labelledby="keynote-title">
      <div className={s.keynoteArt}><Image src={keynote.image} alt="" fill sizes="100vw" /></div>
      <div className={s.keynoteInner}>
        <div data-reveal><Kicker>{keynote.kicker}</Kicker><h2 id="keynote-title">{keynote.title[0]} <em>{keynote.title[1]}</em></h2><p className={s.keynoteLead}>{keynote.lead}</p>
          <div className={s.actions}><button type="button" className={s.cta} onClick={() => commission(programmeOf(keynote.programme), 'academic', 'keynote')}>Book the keynote <ArrowRight size={16} aria-hidden="true" /></button><span className={s.keynoteMeta}>{programmeOf(keynote.programme).format} · {programmeOf(keynote.programme).fee}</span></div></div>
        <ol className={s.acts}>{keynote.acts.map((item, i) => <li key={item.name} data-reveal><span>Act {i + 1}</span><h3>{item.name}</h3><p>{item.text}</p></li>)}</ol>
      </div>
    </section>

    <FrontierQuestion action={<button type="button" className={s.cta} onClick={() => commission(programmeOf('research'), 'academic', 'frontier')}>Take one of these into your course <ArrowRight size={16} aria-hidden="true" /></button>} />

    <span id="inside-the-lab" className={s.anchor} />
    <section id="technology" className={`${s.section} ${s.tech}`} aria-labelledby="technology-title">
      <header className={s.head} data-reveal><Kicker>The frontier technology ecosystem</Kicker><h2 id="technology-title">The world’s most powerful creative technologies. <em>In your hands.</em></h2>
        <p>Organised by what you want to make. Each tool links to the maker’s own learning material, and to a guide I wrote from my own hours in it where I have one.</p></header>
      <p className={s.note}>How to read the labels: “In daily use” means I work in the tool and have no commercial tie to its maker. “Referral partner” means I earn a commission if you subscribe through my link, at no extra cost to you. None of these companies sponsors, endorses or commissions the teaching, and I plan sessions around free tiers or your campus licences.</p>
      <div className={s.tabs} role="group" aria-label="Choose a capability">{capabilities.map((item, i) => <button key={item.id} type="button" aria-pressed={capability === i} aria-controls="capability-panel" onClick={() => { setCapability(i); trackEvent('university_capability_select', { capability: item.id }) }}>{item.label}</button>)}</div>
      <div id="capability-panel" className={s.capability} aria-live="polite">
        <p className={s.capabilityLine}>{capabilities[capability].line}</p>
        <ul>{capabilities[capability].tools.map(tool => <li key={tool.name}>
          <Mark logo={tool.logo} name={tool.name} />
          <div className={s.toolName}><h3>{tool.name}</h3><span data-relation={tool.relation}>{relationLabel[tool.relation]}</span></div>
          <p>{tool.make}</p>
          <div className={s.toolLinks}>
            {tool.guide && <a href={tool.guide.href} onClick={() => trackEvent('university_guide_open', { tool: tool.name })}>{tool.guide.label} <ArrowRight size={14} aria-hidden="true" /></a>}
            <a href={tool.official.href} target="_blank" rel="noopener noreferrer">{tool.official.label} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a>
            {tool.referral && <a href={tool.referral} rel="sponsored noopener" onClick={() => trackEvent('university_referral_click', { tool: tool.name })}>Try {tool.name} (referral link) <ArrowUpRight size={14} aria-hidden="true" /></a>}
          </div>
        </li>)}</ul>
      </div>
    </section>

    <section id="library" className={`${s.section} ${s.ivory}`} aria-labelledby="library-title">
      <header className={s.head} data-reveal><Kicker>The open intelligence library</Kicker><h2 id="library-title">Learn from the frontier. <em>Build beyond it.</em></h2>
        <p>The best free courses and publications I know, next to the practical guides I wrote to go with them. Use it whether or not we ever work together.</p></header>
      <div className={s.tabs} role="group" aria-label="Choose a shelf">{library.map((item, i) => <button key={item.id} type="button" aria-pressed={shelf === i} aria-controls="library-panel" onClick={() => setShelf(i)}>{item.label}</button>)}</div>
      <div id="library-panel" className={s.shelf} aria-live="polite">
        <div><h3>From the universities and labs</h3><ul>{library[shelf].outside.map(item => <li key={item.href}><span>{item.who}</span><a href={item.href} target="_blank" rel="noopener noreferrer">{item.title} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a><p>{item.why}</p></li>)}</ul></div>
        <div><h3>From our own shelf</h3><ul>{library[shelf].ours.map(item => <li key={item.href}><a href={item.href}>{item.label} <ArrowRight size={14} aria-hidden="true" /></a></li>)}</ul>
          <p className={s.note}>The courses and publications on the left belong to their institutions. They are references I recommend. None of these institutions is a partner of FrankX.</p></div>
      </div>
    </section>

    <div className={s.guidance}><Standards /></div>

    <section id="frank" className={`${s.section} ${s.founder}`} aria-labelledby="founder-title">
      <span id="your-host" className={s.anchor} />
      <figure><Image src="/images/portraits/frank-presenting-oracle-2025.jpg" alt="Frank Riemer presenting to a room in Amsterdam" width={960} height={720} sizes="(max-width: 900px) 100vw, 42vw" /><figcaption>Presenting in Amsterdam, 2025</figcaption></figure>
      <div data-reveal>
        <Kicker>Frank Riemer · AI Architect</Kicker>
        <h2 id="founder-title">Built at the intersection of intelligence, creativity <em>and enterprise.</em></h2>
        <p>I spent almost five years inside Oracle, ending in its EMEA AI Center of Excellence, learning what it takes for a large organisation to trust a system. Then I left to build my own: software, music, films and small companies, made with teams of AI agents and published with their source.</p>
        <p>I teach the way I work. You see the real files, we make something in the room, and you keep everything.</p>
        <ol className={s.milestones}>{milestones.map(item => <li key={item.what}><span>{item.when}</span><div><a href={item.href} {...(item.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{item.what} <ArrowUpRight size={14} aria-hidden="true" /></a><p>{item.note}</p></div></li>)}</ol>
        <p className={s.ventures}>Also building {ventures.map((item, i) => <span key={item.name}>{i > 0 && (i === ventures.length - 1 ? ' and ' : ', ')}<a href={item.href}>{item.name}</a></span>)}. <a href="/bio">Full bio</a></p>
      </div>
    </section>

    <section id="campus" className={`${s.section} ${s.ivory}`} aria-labelledby="campus-title">
      <header className={s.head} data-reveal><Kicker>Commission an experience</Kicker><h2 id="campus-title">Bring the next frontier <em>to your campus.</em></h2>
        <p>Tell me which seat you sit in. You get what I would bring, a brief you can forward to whoever signs, and three ways to start.</p></header>
      <div className={s.journeys}>
        <div className={s.seats} role="group" aria-label="Who you are">{journeys.map((item, i) => <button key={item.id} type="button" aria-pressed={journey === i} aria-controls="journey-panel" onClick={() => { setJourney(i); trackEvent('university_journey_select', { journey: item.id }) }}>{item.who}</button>)}</div>
        <article id="journey-panel" className={s.journey} aria-live="polite" aria-atomic="true">
          <h3>{activeJourney.line}</h3>
          <ul>{activeJourney.offers.map(text => <li key={text}>{text}</li>)}</ul>
          {journeyProgramme && <p className={s.journeyFee}><span>Starts with</span><strong>{journeyProgramme.name}</strong><em>{journeyProgramme.format} · {journeyProgramme.fee}</em></p>}
          <div className={s.journeyActions}>
            <button type="button" className={s.ctaDark} onClick={() => commission(journeyProgramme, activeJourney.audience, `journey:${activeJourney.id}`)}>{activeJourney.cta} <ArrowRight size={16} aria-hidden="true" /></button>
            <a className={s.quietDark} href={MEET_AND_GROW_URL} onClick={() => trackEvent('university_planning_call', { journey: activeJourney.id })}><Calendar size={16} aria-hidden="true" /> Book a planning call</a>
            <a className={s.quietDark} href={`mailto:frank@frankx.ai?subject=${encodeURIComponent(activeJourney.cta)}`}><Mail size={16} aria-hidden="true" /> Email Frank</a>
            {journeyProgramme && <button type="button" className={s.quietDark} onClick={() => { onSelect(journeyProgramme); trackEvent('university_brief_print', { programme: journeyProgramme.id }); requestAnimationFrame(() => window.print()) }}><Printer size={16} aria-hidden="true" /> Print the programme brief</button>}
            {activeJourney.also && <a className={s.quietDark} href={activeJourney.also.href}>{activeJourney.also.label} <ArrowRight size={15} aria-hidden="true" /></a>}
          </div>
        </article>
      </div>

      <div className={s.charter} data-reveal>
        <h3>How we work with your institution</h3>
        <ol>{charter.map(item => <li key={item.name}><strong>{item.name}</strong><p>{item.text}</p></li>)}</ol>
      </div>

      {/* Older links from the source-check page still point here. */}
      <span id="programmes" className={s.anchor} />
      <details id="formats" className={s.fees} ref={fees}>
        <summary><span><strong>Formats and fees</strong><small>Every format, what it includes and what it costs.</small></span><span aria-hidden="true" className={s.plus}>+</span></summary>
        <div id="programme-scope" className={s.scope} aria-live="polite" tabIndex={-1}>
          <h3>{selected.name} <em>{selected.format} · {selected.fee}</em></h3>
          <button type="button" className={s.quietDark} onClick={() => { trackEvent('university_brief_print', { programme: selected.id }); window.print() }}><Printer size={16} aria-hidden="true" /> Print the {selected.name} brief</button>
          <dl><div><dt>The session</dt><dd>{selected.session}</dd></div><div><dt>Host preparation</dt><dd>{selected.host}</dd></div><div><dt>Budget owner</dt><dd>{selected.buyer}</dd></div></dl>
        </div>
        <div className={s.feeTable} role="table" aria-label="Programme formats and fees">
          {universityProgrammes.map(item => <div role="row" key={item.id} aria-current={selected.id === item.id ? 'true' : undefined}>
            <div role="cell"><strong>{item.name}</strong><span>{item.format} · {item.audience}</span></div>
            <p role="cell">{item.output}</p>
            <div role="cell" className={s.feeCell}><em>{item.fee}</em><button type="button" className={s.briefLink} aria-pressed={selected.id === item.id} onClick={() => { onSelect(item); requestAnimationFrame(() => { const brief = document.getElementById('programme-scope'); brief?.scrollIntoView({ block: 'start' }); brief?.focus({ preventScroll: true }) }) }}>Read the brief<span className={s.srOnly}> for {item.name}</span></button><a href={`?programme=${item.id}#join`} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); commission(item, undefined, 'fees') } }}>Request dates<span className={s.srOnly}> for {item.name}</span> <ArrowRight size={14} aria-hidden="true" /></a></div>
          </div>)}
        </div>
        <p className={s.note}>Fees are indicative, per engagement, in EUR and exclude VAT and travel. A booking is agreed in a written scope and quote. One free student lab a month for a local host, subject to availability.</p>
      </details>

      <div className={s.inquiry}>{intake}</div>
    </section>

    <section id="next" className={`${s.section} ${s.closing}`} aria-labelledby="next-title">
      <header className={s.head} data-reveal><Kicker>{closing.kicker}</Kicker><h2 id="next-title">{closing.title[0]} <em>{closing.title[1]}</em></h2><p>{closing.lead}</p>
        <div className={s.actions}><a href="#campus" className={s.cta}>Bring Starlight to your campus <ArrowRight size={16} aria-hidden="true" /></a><a href={closing.academy.href} className={s.ghost} onClick={() => trackEvent('university_academy_click', { placement: 'closing' })}>{closing.academy.label} <ArrowUpRight size={16} aria-hidden="true" /></a></div></header>
      <ul className={s.family} data-reveal>{family.map(item => <li key={item.name}>{item.href ? <a href={item.href}>{item.name} <ArrowUpRight size={13} aria-hidden="true" /></a> : <span>{item.name}<small>In formation</small></span>}<p>{item.line}</p></li>)}</ul>
    </section>

    <details className={s.dossier} id="university-dossier">
      <summary>Research notes, study designs and evidence <span aria-hidden="true" className={s.plus}>+</span></summary>
      <div className={s.dossierLinks}>{presentation}</div>
      {research}
    </details>

    <dialog ref={dialog} className={s.dialog} aria-labelledby="experience-title" onClose={() => setOpen(null)} onClick={event => { if (event.target === dialog.current) closeExperience() }}>
      {open && <ExperienceDetail item={open} onClose={closeExperience} onLeave={() => setOpen(null)} onCommission={() => commission(programmeOf(open.cta.programme), open.cta.audience, `experience:${open.id}`)} />}
    </dialog>
  </div>
}

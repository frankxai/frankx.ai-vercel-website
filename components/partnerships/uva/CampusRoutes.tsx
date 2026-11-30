'use client'

import Image from 'next/image'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import type { AudienceId } from '@/content/partnerships/university-collaboration'
import { universityProgrammes, type UniversityProgramme } from '@/content/partnerships/university-programmes'
import { bench, ladder, seats, standards } from '@/content/partnerships/university-routes'
import { trackEvent } from '@/lib/analytics'
import s from './campus-routes.module.css'

export function Routes({ onRoute }: { onRoute: (programme: UniversityProgramme, audience: AudienceId) => void }) {
  const [active, setActive] = useState(0)
  const seat = seats[active]
  const programme = universityProgrammes.find(item => item.id === seat.programme)!

  return <section id="routes" className={s.routes} aria-labelledby="routes-heading">
    <header className={s.head}>
      <p className={s.kicker}><span className={s.line} /> Seven seats</p>
      <h2 id="routes-heading">Which seat<br /><em>are you in?</em></h2>
      <p>Pick yours. You get what I would run, what your people keep and what it costs.</p>
    </header>
    <div className={s.board}>
      <div className={s.seats} role="group" aria-label="Choose your seat">
        {seats.map((item, i) => <button key={item.id} type="button" aria-pressed={active === i} aria-controls="route-detail"
          onClick={() => { setActive(i); trackEvent('university_route_select', { route: item.id }) }}>
          <span>{String(i + 1).padStart(2, '0')}</span>{item.seat}
        </button>)}
      </div>
      <article id="route-detail" className={s.detail} aria-live="polite" aria-atomic="true">
        <blockquote>“{seat.job}”</blockquote>
        <dl>
          <div><dt>What I would run</dt><dd><strong>{programme.name}</strong> · {programme.format}<br />{seat.run}</dd></div>
          <div><dt>What you keep</dt><dd>{seat.keep}</dd></div>
        </dl>
        <div className={s.foot}>
          <div><small>{programme.id === 'student' ? 'One selected host a month' : 'Indicative fee'}</small><strong>{programme.fee}</strong></div>
          <button type="button" className={s.cta} onClick={() => { trackEvent('university_route_request', { route: seat.id, programme: programme.id }); onRoute(programme, seat.audience) }}>Request dates <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      </article>
    </div>
    <ol className={s.ladder}>
      {ladder.map((item, i) => <li key={item.step}>
        <span className={s.node}>{i + 1}</span>
        <small>{item.step}</small><h3>{item.title}</h3><p>{item.detail}</p>
        <a href={item.href}>{item.link} <ArrowRight size={14} aria-hidden="true" /></a>
      </li>)}
    </ol>
  </section>
}

export function Bench() {
  return <section id="bench" className={s.bench} aria-labelledby="bench-heading">
    <header className={s.head}>
      <p className={s.kicker}><span className={s.line} /> On the workbench</p>
      <h2 id="bench-heading">The tools on the table,<br /><em>and the guides behind them.</em></h2>
      <p>Students can open every tool we use that same evening. I have written a working guide for each one, from the hours I spend in them making my own films, songs and software.</p>
      <p className={s.note}>Sessions run on free tiers or your campus licences. Two of these guides carry referral links: I earn a commission if you subscribe to ElevenLabs or Higgsfield through them. None of these companies sponsors the teaching.</p>
    </header>
    <ul className={s.tools}>
      {bench.map(tool => <li key={tool.name}>
        <span className={s.mark} aria-hidden="true">{tool.logo ? <Image src={tool.logo} alt="" width={26} height={26} unoptimized /> : tool.name.slice(0, 1)}</span>
        <div><h3>{tool.name}</h3><p>{tool.use}</p></div>
        <a href={tool.guide} onClick={() => trackEvent('university_guide_open', { tool: tool.name })}>Read the guide<span className={s.srOnly}> to {tool.name}</span> <ArrowRight size={14} aria-hidden="true" /></a>
      </li>)}
    </ul>
  </section>
}

export function Standards() {
  return <section id="standards" className={s.standards} aria-labelledby="standards-heading">
    <header className={s.head}>
      <p className={s.kicker}><span className={s.line} /> The rules on your desk</p>
      <h2 id="standards-heading">Designed around guidance<br /><em>you already answer to.</em></h2>
      <p>I read the published guidance before I plan a session. Here is what four of those documents ask for, and what happens in the room because of it.</p>
    </header>
    <div className={s.table} role="table" aria-label="Published guidance and how sessions respond">
      <div role="row" className={s.thead}><span role="columnheader">The document</span><span role="columnheader">What it asks</span><span role="columnheader">In the room</span></div>
      {standards.map(item => <div role="row" key={item.href}>
        <div role="cell"><a href={item.href} target="_blank" rel="noopener noreferrer">{item.source} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a><small>{item.who}</small></div>
        <p role="cell">{item.asks}</p>
        <p role="cell">{item.room}</p>
      </div>)}
    </div>
    <p className={s.note}>These are public documents. None of these bodies has reviewed or endorsed my sessions.</p>
  </section>
}

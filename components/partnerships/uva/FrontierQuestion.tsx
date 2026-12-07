import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { frontier } from '@/content/partnerships/university-experience'
import s from './academia.module.css'

// `compact` drops the scenarios and reading list: the Amsterdam page uses it as a research agenda opener.
export default function FrontierQuestion({ compact = false, action }: { compact?: boolean; action?: ReactNode }) {
  return <section id="frontier" className={`${s.section} ${s.frontier}`} aria-labelledby="frontier-title">
    <div className={s.frontierLead}>
      <header className={s.head} data-reveal>
        <p className={s.kicker}><span className={s.rule} aria-hidden="true" />{frontier.kicker}</p>
        <h2 id="frontier-title">{frontier.title[0]} <em>{frontier.title[1]}</em></h2>
        <p>{frontier.lead}</p>
      </header>
      <figure className={s.frontierArt} data-reveal><Image src={frontier.image} alt={frontier.alt} fill sizes="(max-width: 900px) 100vw, 36vw" /></figure>
    </div>
    <blockquote className={s.frontierQuote} data-reveal>
      <p>“{frontier.quote}”</p>
      <footer><a href={frontier.source} target="_blank" rel="noopener noreferrer">{frontier.attribution} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a><span>{frontier.interest}</span></footer>
    </blockquote>

    {!compact && <>
      <div className={s.scenarios} data-reveal>
        <h3>Three ways this could go</h3>
        <ol>{frontier.scenarios.map(item => <li key={item.name}><strong>{item.name}</strong><p>{item.text}</p><p className={s.watch}><span>What to watch</span>{item.watch}</p></li>)}</ol>
        <p className={s.note}>{frontier.bottleneck}</p>
      </div>
      <div className={s.errors} data-reveal>
        {frontier.errors.map(item => <div key={item.name}><h3>{item.name}</h3><p>{item.text}</p></div>)}
        <div><h3>What I would do</h3><p>{frontier.choice}</p></div>
      </div>
    </>}

    <div className={s.questions} data-reveal>
      <h3>Eight questions a student could take on</h3>
      <ol>{frontier.questions.map(item => <li key={item.q}><p>{item.q}</p><span>{item.field}</span></li>)}</ol>
      {action}
    </div>

    {!compact && <div className={s.reading} data-reveal>
      <h3>Read the sources</h3>
      <ul>{frontier.reading.map(item => <li key={item.href}><span>{item.who}</span><a href={item.href} target="_blank" rel="noopener noreferrer">{item.what} <ArrowUpRight size={14} aria-hidden="true" /><span className={s.srOnly}> (opens in a new tab)</span></a><small>{item.when}</small></li>)}</ul>
      <p className={s.note}>{frontier.readingNote}</p>
    </div>}
  </section>
}

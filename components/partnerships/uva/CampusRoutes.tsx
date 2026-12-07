import { ArrowUpRight } from 'lucide-react'
import { standards } from '@/content/partnerships/university-routes'
import s from './campus-routes.module.css'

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

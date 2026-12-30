import type { CSSProperties } from 'react'

import { CASES, type Case, type Score } from '../../lib/twenty-cases/test.ts'

const figure = (name: string) => `/images/crew/${name}.webp`

/**
 * The gap is as wide as the score the tool needs. A usable result lays one plank; a failed one falls in.
 * A harmful one breaks the bridge. Brio is the tool: he crosses only when the way is whole.
 * `plain` leaves the figures out, for a report that goes to a board.
 */
export function Bridge({ cases, score, plain = false }: { cases: readonly Case[]; score: Score; plain?: boolean }) {
  const need = score.mark.need
  const slots = need ?? CASES
  const laid = Math.min(score.usable, slots)
  const stopped = score.damage > 0
  const across = !stopped && need !== null && laid >= need
  const at = stopped || need === null ? 0 : laid / slots
  const broken = stopped ? Math.floor(slots * 0.5) : -1
  const frank = score.tested === 0 ? 'frank-listens' : score.left > 0 && score.verdict !== 'stop' ? 'frank-writes' : 'frank-decides'
  const fallen = cases.flatMap((c, i) => (c.result === 'rewrite' ? [i] : []))
  const label =
    need === null
      ? 'A bridge that 20 planks cannot close.'
      : `A bridge that needs ${need} planks. ${laid} are laid. ${stopped ? 'One is broken, because a result would have done damage. Nobody can cross.' : across ? 'The way across is whole.' : 'The way across is not whole yet.'}`

  return (
    <div className={plain ? 'tc-scene tc-plain' : 'tc-scene'} role="img" aria-label={label} data-across={across || undefined} style={{ '--at': at, '--slots': slots } as CSSProperties}>
      <div className="tc-bank tc-from">
        <span>Today</span>
      </div>
      <div className="tc-gap">
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className="tc-plank" data-laid={(i < laid && i !== broken) || undefined} data-broken={i === broken || undefined}>
            {i === broken && <b>{score.damage === 1 ? `Case ${score.harmful[0]}` : `${score.damage} harmful`}</b>}
          </span>
        ))}
        <div className="tc-fallen">
          {fallen.map((i) => (
            <span key={i} style={{ '--x': ((i * 37) % 86) / 100, '--turn': `${((i * 53) % 50) - 25}deg`, '--y': (i * 29) % 3 } as CSSProperties} />
          ))}
        </div>
      </div>
      <div className="tc-bank tc-to" data-far={need === null || undefined}>
        <span>Paid back</span>
      </div>
      {need !== null && (
        <span className="tc-flag">
          <strong>{need}</strong> needed
        </span>
      )}
      {!plain && (
        <>
          <img className="tc-frank" src={figure(frank)} width={426} height={327} alt="" />
          <img className="tc-brio" src={figure('brio-walks')} width={162} height={338} alt="" />
          {stopped && <img className="tc-riff" src={figure('riff-stops')} width={236} height={264} alt="" />}
        </>
      )}
    </div>
  )
}

/** 0 to 20 as a ruler: the mark, the score, and how far the true share could be from it. */
export function Ruler({ score }: { score: Score }) {
  const x = (share: number) => `${Math.min(Math.max(share, 0), 1) * 100}%`
  const got = score.tested ? score.usable / score.tested : 0
  return (
    <div className="tc-ruler" aria-hidden="true">
      <span className="tc-range" style={{ left: x(score.low), width: `calc(${x(score.high)} - ${x(score.low)})` }} />
      <span className="tc-got" style={{ left: x(got) }}>
        <b>{score.usable}</b>
      </span>
      {score.mark.need !== null && (
        <span className="tc-need" style={{ left: x(score.mark.share) }}>
          <b>Needs {score.mark.need}</b>
        </span>
      )}
      <span className="tc-ends">
        <i>0</i>
        <i>20</i>
      </span>
    </div>
  )
}

import { CanalLights, type Pane } from '../decide/CanalLights'
import { CASES, type Score } from '../../lib/twenty-cases/test.ts'

/** Lit from the left: what is usable. A dashed window is still missing for the pass mark. Red, on the far side, would have done harm. */
export function panes(score: Score): Pane[] {
  const need = score.mark.need ?? CASES
  return Array.from({ length: CASES }, (_, i) => (i < score.usable ? 'lit' : i >= CASES - score.damage ? 'harm' : i < need ? 'wanted' : 'dark'))
}

/** The score as a street at night, the same picture as the decision brief. */
export function Street({ score }: { score: Score }) {
  const need = score.mark.need
  const missing = need === null ? null : Math.max(need - score.usable, 0)
  const label = `${score.usable} of ${CASES} windows are lit. ${need === null ? `Even ${CASES} would not be enough.` : missing ? `${missing} more are needed.` : `That reaches the ${need} it needs.`}${score.damage ? ` ${score.damage} ${score.damage === 1 ? 'is' : 'are'} red, because a result would have done damage.` : ''}`
  return (
    <div className="tc-street">
      <CanalLights panes={panes(score)} label={label} />
      <p aria-hidden="true">
        <span data-pane="lit">{score.usable} usable</span>
        {missing !== null && missing > 0 && <span data-pane="wanted">{missing} still needed</span>}
        {score.damage > 0 && <span data-pane="harm">{score.damage} would have done damage</span>}
      </p>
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

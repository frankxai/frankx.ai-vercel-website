import { EXAMPLE_MONTHS, monthsAt, yearsLabel } from '../../lib/twenty-cases/test.ts'
import { LINES, OPTIONS, REPORT, REQUESTS, sumFor } from '../../lib/twenty-cases/sprint.ts'
import { Bridge, Ruler } from './Bridge'

const MARK = { usable: 'Usable', rewrite: 'Rewrite', damage: 'Harmful' } as const
const VERDICT: Record<string, string> = { pass: 'It earns its price', close: 'It passes, but not by enough', damage: 'Do not switch it on', stop: 'It falls short' }

/** The finished report, as the client would hold it. Place it on any page inside an `rs` scope. */
export function SprintReport() {
  const sums = OPTIONS.map(sumFor)
  return (
    <article className="rs-paper sr" aria-labelledby="sr-answer">
      <header className="sr-head">
        <p>{REPORT.client}</p>
        <p className="sr-question">“{REPORT.question}”</p>
        <h2 id="sr-answer">{REPORT.answer}</h2>
        <p className="sr-because">{REPORT.because}</p>
      </header>

      {LINES.map(({ option, score, pays }) => (
        <section key={option.id} className="sr-option" aria-label={option.name}>
          <div className="sr-option-head">
            <div>
              <h3>{option.name}</h3>
              <p>
                {option.what}. It has to be paid back in {yearsLabel(EXAMPLE_MONTHS)}.
              </p>
            </div>
            <p className="sr-verdict" data-verdict={score.verdict}>
              {VERDICT[score.verdict]}
            </p>
          </div>
          <Bridge cases={option.cases} score={score} plain />
          <div className="sr-facts">
            <dl>
              <div>
                <dt>Usable</dt>
                <dd>
                  {score.usable} of {score.tested}
                </dd>
              </div>
              <div>
                <dt>Would have done damage</dt>
                <dd>{score.damage === 0 ? 'None' : score.damage}</dd>
              </div>
              <div>
                <dt>Pays for itself in</dt>
                <dd>{pays}</dd>
              </div>
              <div>
                <dt>At the low end of the range</dt>
                <dd>{monthsAt(option.work, score.low)}</dd>
              </div>
            </dl>
            <Ruler score={score} />
          </div>
        </section>
      ))}

      <section className="sr-block">
        <h3>The sum behind both</h3>
        <p>
          Both have to be paid back in two years. The add-on costs less, so it needs {LINES[0].score.mark.need} usable results of 20 and the build needs {LINES[1].score.mark.need}. Setup and running costs are in here.
          Your own hours to switch it on are not.
        </p>
        <div className="sr-scroll" tabIndex={0} role="region" aria-label="The sum, line by line">
          <table className="sr-sums">
            <thead>
              <tr>
                <th scope="col">Each month</th>
                <th scope="col">Add-on</th>
                <th scope="col">Build</th>
              </tr>
            </thead>
            <tbody>
              {sums[0].map(([label, value], i) => (
                <tr key={label}>
                  <th scope="row">{i === 0 ? 'Writing time saved by the usable drafts' : label}</th>
                  <td>{value}</td>
                  <td>{sums[1][i][1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sr-turning">
        <h3>{REPORT.turning.title}</h3>
        <p>{REPORT.turning.body}</p>
      </section>

      <section className="sr-block">
        <h3>All 20 cases</h3>
        <p>Your quoter wrote the right answer first. Then I ran the request through both tools and marked what came back. Your quoter checked my marks.</p>
        <div className="sr-scroll" tabIndex={0} role="region" aria-label="All 20 cases">
          <table className="sr-cases">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Request</th>
                <th scope="col">The right answer</th>
                <th scope="col">Add-on</th>
                <th scope="col">Build</th>
              </tr>
            </thead>
            <tbody>
              {REQUESTS.map(([request, right], i) => (
                <tr key={request}>
                  <td>{i + 1}</td>
                  <th scope="row">
                    {request}
                    <span className="sr-right">{right}</span>
                  </th>
                  <td>{right}</td>
                  {OPTIONS.map((o) => (
                    <td key={o.id} data-result={o.cases[i].result}>
                      {MARK[o.cases[i].result]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="sr-columns">
        <section>
          <h3>My conditions</h3>
          <ul>
            {REPORT.conditions.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>What would change my mind</h3>
          <ul>
            {REPORT.change.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Your first 30 days</h3>
          <dl>
            {REPORT.days.map((d) => (
              <div key={d.when}>
                <dt>{d.when}</dt>
                <dd>{d.what}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3>What you keep</h3>
          <ul>
            {REPORT.keep.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  )
}

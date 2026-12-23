import { QUESTION_LABEL, RESULT_LABEL, shownPath, STATE_LABEL, WHO_LABEL, type Checked } from '@/lib/architect/website/report-text'

import { NextStep, Section } from './parts'

const STATE_LOOK = { fine: 'text-emerald-800', fix: 'text-[#8a2f12]', unknown: 'text-[#4e5149]' } as const

function Quote({ quote, url }: { quote: string; url: string }) {
  return (
    <span className="block text-[#4e5149]">
      “{quote}” <span className="whitespace-nowrap">on {shownPath(url)}</span>
    </span>
  )
}

export function WebsiteSheet({ checked, label, writing = false }: { checked: Checked; label: string; writing?: boolean }) {
  const { site, task, pages, checks, report, offer } = checked
  return (
    <article
      id="website-report"
      aria-label={label}
      aria-busy={writing}
      className="scroll-mt-28 rounded-[2rem] bg-[#f3efe6] p-6 text-[#171915] sm:p-9 print:rounded-none print:p-0"
    >
      <p className="text-sm text-[#4e5149]">{label}</p>
      <h2 className="mt-3 min-h-[1.1em] text-balance font-display text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] [overflow-wrap:anywhere]">
        {site}
      </h2>
      {report ? <p className="mt-4 max-w-[60ch] text-lg leading-8 text-[#3b3f37]">{report.business}</p> : null}

      <div className="mt-8 space-y-7 [overflow-wrap:anywhere]">
        {report ? (
          <>
            <section className="rounded-3xl bg-[#171915] p-5 text-white sm:p-6">
              <h3 className="text-sm font-medium text-white/75">The task: {task}</h3>
              <p className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.01em]">{RESULT_LABEL[report.task.result]}</p>
              <p className="mt-2 text-[0.95rem] leading-7 text-white/85">{report.task.detail}</p>
            </section>

            {report.fixes.length ? (
              <Section title="Fix these first">
                <ol className="list-decimal space-y-4 pl-5">
                  {report.fixes.map((fix, i) => (
                    <li key={i}>
                      <span className="font-medium text-[#171915]">{fix.what}</span>
                      <span className="block"><strong className="font-semibold text-[#171915]">Done when:</strong> {fix.done_when}</span>
                      <span className="block text-sm text-[#4e5149]">{WHO_LABEL[fix.who]}</span>
                    </li>
                  ))}
                </ol>
              </Section>
            ) : null}

            {report.conflicts.length ? (
              <Section title="Facts that disagree">
                <ul className="space-y-3">
                  {report.conflicts.map(({ fact, a, b }, i) => (
                    <li key={i}><span className="font-medium text-[#171915]">{fact}</span><Quote {...a} /><Quote {...b} /></li>
                  ))}
                </ul>
              </Section>
            ) : null}

            <Section title="What a buyer asks">
              <dl className="space-y-3">
                {report.answers.map(({ question, answer, proof }) => (
                  <div key={question}>
                    <dt className="font-medium text-[#171915]">{QUESTION_LABEL[question]}</dt>
                    <dd>{proof ? <>{answer}<Quote {...proof} /></> : <span className="text-[#8a2f12]">Not found in the text we read</span>}</dd>
                  </div>
                ))}
              </dl>
              {report.removed ? (
                <p className="text-sm text-[#4e5149]">
                  {report.removed === 1 ? 'One finding was' : `${report.removed} findings were`} left out because the quote was not on the page.
                </p>
              ) : null}
            </Section>
          </>
        ) : null}

        {checks.length ? (
          <Section title="How the pages are built">
            <ul className="space-y-3">
              {checks.map(check => (
                <li key={check.id}>
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-medium text-[#171915]">{check.title}</span>
                    <span className={`text-sm font-medium ${STATE_LOOK[check.state]}`}>{STATE_LABEL[check.state]}</span>
                  </span>
                  <span className="block">{check.detail}</span>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {pages.length ? (
          <Section title="Pages">
            <ul className="space-y-1">
              {pages.map(page => (
                <li key={page.url}>{shownPath(page.url)}{page.note ? <span className="block text-sm text-[#8a2f12]">{page.note}</span> : null}</li>
              ))}
            </ul>
          </Section>
        ) : null}

        {report && offer ? <NextStep offer={offer} why={report.why || offer.detail} /> : null}
      </div>
      {writing ? <p className="mt-6 text-sm text-[#4e5149] motion-safe:animate-pulse">Writing…</p> : null}
    </article>
  )
}

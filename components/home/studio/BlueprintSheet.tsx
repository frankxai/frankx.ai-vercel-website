// A real answer from the live AI Architect (/architect, 25 December 2026), shortened. The job is this site's own.
// Swap it only for another real answer to a real job, and keep the caption true.
const steps = [
  {
    who: 'Software',
    name: 'List the claims',
    job: 'A script finds prices, model names and product names in every article and records the file, line and sentence.',
  },
  {
    who: 'Agent',
    name: 'Check the official sources',
    job: 'Claude Code reads each product’s official page and reports changes with the address, the quoted text and the date.',
  },
  { who: 'You', name: 'Confirm the facts', job: 'You compare each reported change with its source and accept or reject it.' },
  {
    who: 'Software',
    name: 'Find the affected lines',
    job: 'A script matches the confirmed changes to the article lines that need a look.',
  },
  {
    who: 'Agent',
    name: 'Draft the corrections',
    job: 'Claude Code puts small edits in a pull request and skips statements that are clearly historical.',
  },
  { who: 'You', name: 'Approve and publish', job: 'You merge only the changes you agree with.' },
]

export function BlueprintSheet() {
  return (
    <figure className="flex flex-col gap-4">
      <div className="rounded-[4px] border border-white/15 bg-[#f4f1ea] p-6 text-[#141716] shadow-[0_50px_120px_-45px_rgba(110,231,183,0.28)] sm:p-10 lg:rotate-[0.4deg]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#141716]/15 pb-3 text-base text-[#37403d]">
          <span className="inline-flex items-center gap-2 font-mono">
            <span className="h-2 w-2 rounded-full bg-[#065f46]" aria-hidden="true" />
            Live /architect blueprint
          </span>
          <span className="font-mono text-[#065f46]">6 steps</span>
        </div>
        <h3 className="text-balance font-serif text-3xl leading-tight sm:text-4xl">
          Weekly check for outdated prices and AI claims
        </h3>
        <ol className="mt-6 border-t border-[#141716]/20">
          {steps.map((step) => (
            <li key={step.name} className="grid gap-1 border-b border-[#141716]/20 py-3 sm:grid-cols-[6rem_1fr] sm:gap-4">
              <span className="font-serif text-xl italic text-[#065f46]">{step.who}</span>
              <span className="text-[17px] leading-relaxed">
                <span className="font-semibold">{step.name}.</span> {step.job}
              </span>
            </li>
          ))}
        </ol>
        <dl className="mt-6 grid gap-6 text-[17px] leading-relaxed sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Acceptance test</dt>
            <dd className="text-[#37403d]">
              Mark the outdated lines in 20 articles by hand. The run has to find every one, and every proposed edit
              links to a source.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Likeliest failure</dt>
            <dd className="text-[#37403d]">
              A price from the wrong plan or billing period. Store both with every price, and reject an edit without a
              quoted source.
            </dd>
          </div>
        </dl>
      </div>
      <figcaption className="text-base leading-relaxed text-[#b4bcc4]">
        Written by the AI Architect on 25 December 2026 for a real job on this site, which has more than 300 articles.
        Shortened here. The system is not built yet.
      </figcaption>
    </figure>
  )
}

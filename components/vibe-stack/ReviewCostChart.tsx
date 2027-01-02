import { costPerProblem, readableDate, vibeStack } from '@/lib/vibe-coding-stack'

/** Published gstack review results, with the cost per problem worked out from them. */
export default function ReviewCostChart() {
  const { rows, pullRequests, version, source, readOn } = vibeStack.reviewTest
  const max = Math.max(...rows.map((r) => r.found))
  return (
    <figure className="my-10 rounded-2xl border border-white/10 bg-[#0d1117] p-5 sm:p-7">
      <p className="text-lg font-semibold text-white">Serious problems found across {pullRequests} pull requests</p>
      <dl className="mt-6 space-y-6">
        {rows.map((row) => (
          <div key={row.id}>
            <dt className="flex flex-wrap items-baseline justify-between gap-x-4 text-base text-white/85">
              <span>{row.label}</span>
              <span className="font-mono text-sm tabular-nums text-white/65">${row.usdPerPr.toFixed(2)} per pull request</span>
            </dt>
            <dd className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span className="block h-5 sm:h-7 sm:flex-1" aria-hidden="true">
                <span
                  className={`block h-full rounded-r ${row.id === 'gstack' ? 'bg-emerald-400' : 'bg-white/25'}`}
                  style={{ width: `${(row.found / max) * 100}%` }}
                />
              </span>
              <span className="shrink-0 text-sm text-white/75 sm:w-44 sm:text-right">
                <span className="font-mono text-lg tabular-nums text-white">{row.found}</span> found,{' '}
                <span className="whitespace-nowrap">${costPerProblem(row).toFixed(2)} each</span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-6 text-sm leading-6 text-white/60">
        Counts and cost per pull request come from the{' '}
        <a href={source} className="text-emerald-300 underline underline-offset-4">gstack README</a>, tests of {version}, read on {readableDate(readOn)}. The cost
        per problem is our arithmetic.
      </figcaption>
    </figure>
  )
}

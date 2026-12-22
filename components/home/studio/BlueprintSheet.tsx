// A real answer from the AI Architect (pull request 1522, preview of 8dfc038e, 22 December 2026), shortened.
// The bakery was invented for the test, and the caption says so. Swap it only for another real answer.
const parts = [
  { who: 'You', name: 'Export the till sales', job: 'Paste each shop’s item sales, with their times, into one spreadsheet.' },
  {
    who: 'Software',
    name: 'Suggest tomorrow’s numbers',
    job: 'For each bread, it takes the middle value of the last four same weekdays and adds a small margin.',
  },
  { who: 'You', name: 'Adjust and decide', job: 'You change the numbers for weather, holidays or large orders.' },
]

export function BlueprintSheet() {
  return (
    <figure className="flex flex-col gap-4">
      <div className="rounded-[3px] bg-[#f4ead9] p-6 text-[#21180f] shadow-[0_50px_120px_-40px_rgba(233,176,106,0.5)] sm:p-10 lg:rotate-[0.6deg]">
        <h3 className="text-balance font-serif text-3xl leading-tight sm:text-4xl">Plan tomorrow’s bread for both shops</h3>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-[#4c3d2c]">
          This first version needs no AI, because a spreadsheet with fixed rules can do the sums.
        </p>
        <ol className="mt-7 border-t border-[#21180f]/20">
          {parts.map((part) => (
            <li key={part.name} className="grid gap-1 border-b border-[#21180f]/20 py-4 sm:grid-cols-[7rem_1fr] sm:gap-4">
              <span className="font-serif text-xl italic text-[#8a4b12]">{part.who}</span>
              <span className="text-[17px] leading-relaxed">
                <span className="font-semibold">{part.name}.</span> {part.job}
              </span>
            </li>
          ))}
        </ol>
        <dl className="mt-6 grid gap-6 text-[17px] leading-relaxed sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Do this tonight</dt>
            <dd className="text-[#4c3d2c]">Start counting leftovers, so you have figures from before the change.</dd>
          </div>
          <div>
            <dt className="font-semibold">What could go wrong</dt>
            <dd className="text-[#4c3d2c]">
              A bread that sells out at 2 pm shows low sales. Never lower its number for a day it sold out.
            </dd>
          </div>
        </dl>
      </div>
      <figcaption className="text-base text-[#d9cab5]">
        A real plan from the AI Architect, shortened. The bakery is invented, and yours starts from your own job.
      </figcaption>
    </figure>
  )
}

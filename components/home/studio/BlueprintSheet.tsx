// The example from the AI Architect's own page (components/architect/example.ts), shortened to one sheet.
const parts = [
  { who: 'Software', name: 'Collect enquiries', job: 'Mail from the form and the inbox lands in one sheet, one row each.' },
  { who: 'Agent', name: 'Sort and draft', job: 'It marks the kind of project and drafts a reply from your past answers.' },
  { who: 'You', name: 'Approve and send', job: 'You read the draft, fix it and send it from your own mailbox.' },
]

export function BlueprintSheet() {
  return (
    <figure className="flex flex-col gap-4">
      <div className="rounded-[3px] bg-[#f4ead9] p-6 text-[#21180f] shadow-[0_50px_120px_-40px_rgba(233,176,106,0.5)] sm:p-10 lg:rotate-[0.6deg]">
        <h3 className="text-balance font-serif text-3xl leading-tight sm:text-4xl">Enquiry desk for a two-person studio</h3>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-[#4c3d2c]">
          Every enquiry has a drafted reply waiting each morning. You still decide what is sent.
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
            <dt className="font-semibold">The first build is done when</dt>
            <dd className="text-[#4c3d2c]">Ten real enquiries in a row need fewer than two edits each.</dd>
          </div>
          <div>
            <dt className="font-semibold">What could go wrong</dt>
            <dd className="text-[#4c3d2c]">
              It could promise a date you cannot keep. So drafts never contain dates or prices.
            </dd>
          </div>
        </dl>
      </div>
      <figcaption className="text-base text-[#d9cab5]">An example plan, shortened. Yours starts from your own job.</figcaption>
    </figure>
  )
}

const offers = [
  ['€249', 'Supplied article', 'You provide a complete draft. We check the claims, edit and label the piece.'],
  ['€449', 'Original article', 'We write 500–800 words around one reader question using your documentation.'],
  ['€895+', 'Technology feature', 'We follow a technical decision from the first constraint to the trade-offs. Hands-on testing is scoped separately.'],
]

export default function Sponsorship() {
  return (
    <section id="sponsorship" aria-labelledby="commission" className="scroll-mt-24" style={{ backgroundColor: "#f7f3eb", color: "#161719" }}>
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-32">
        <p className="font-mono text-sm uppercase tracking-widest">FrankX / Sponsored education</p>
        <h2 id="commission" className="my-6 max-w-3xl text-balance font-display text-4xl font-semibold leading-tight md:text-5xl">
          What should a reader be able to build by the end?
        </h2>
        <p className="max-w-2xl text-lg">A useful brief can be as small as keeping a character recognizable across three shots. Send the task, who it’s for and where people get stuck.</p>
        <dl className="my-10 grid gap-8 md:grid-cols-3">
          {offers.map(([rate, name, scope]) => (
            <div key={name} className="border-t border-[#847159] pt-5">
              <dt className="text-xl font-semibold">{name}</dt>
              <dd className="my-3 font-mono text-3xl">{rate}</dd>
              <dd className="leading-relaxed">{scope}</dd>
            </div>
          ))}
        </dl>
        <p className="max-w-3xl leading-relaxed">Prices exclude VAT. Tutorials, video and workshops are quoted separately. We name the sponsor, tag paid links and retain final editorial control. Rankings, favorable reviews and search authority are never for sale.</p>
        <a style={{ backgroundColor: "#161719", color: "#fff" }} className="mt-6 inline-block rounded px-5 py-4 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black" href="mailto:frank@frankx.ai?subject=FrankX%20education%20brief&amp;body=Reader%20and%20task%3A%0AProduct%20URL%3A%0ABudget%3A%0ATiming%3A%0ARights%20needed%3A">Discuss a paid lesson</a>
      </div>
    </section>
  )
}

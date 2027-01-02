import programs from '@/data/affiliate/programs.json'
import { partnerWorkflows } from '@/lib/affiliates/partner-workflows'

export default function PartnerWorkflows() {
  const links = partnerWorkflows(programs.programs)

  return (
    <section
      aria-labelledby="partner-workflows"
      className="mx-auto max-w-4xl px-6 py-16 text-white sm:py-20 lg:px-8"
    >
      <h2 id="partner-workflows" className="text-2xl font-bold tracking-tight text-white">
        Five tools and a test for each
      </h2>
      <p className="mt-3 mb-8 text-base leading-relaxed text-white/75">
        Before you commit to a subscription, run a small test with a result you can check yourself.
      </p>
      <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
        {links.map(link => (
          <li key={link.name} className="grid gap-3 py-6 sm:grid-cols-[1fr_12rem] sm:gap-8">
            <div>
              <h3 className="text-base font-semibold text-white">{link.task}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-white/70">{link.example}</p>
            </div>
            <div>
              <p className="mb-2 text-sm leading-relaxed text-white/65">
                {link.sponsored ? 'Affiliate link. I may earn a commission if you buy through it.' : 'Direct link'}
              </p>
              <a
                href={link.href}
                rel={link.sponsored ? 'sponsored noopener' : 'noopener'}
                className="inline-flex min-h-11 items-center rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Open {link.name}
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-base leading-relaxed text-white/70">
        For a worked example, try the{' '}
        <a className="text-emerald-300 underline underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300" href="/guides/elevenlabs-voice-guide">
          voice briefing guide
        </a> or the{' '}
        <a className="text-emerald-300 underline underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300" href="/blog/apify-mcp-vs-actor-api">price comparison test</a>.
        When the handoff between tools is the hard part,{' '}
        <a className="text-emerald-300 underline underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300" href="/contact">send me a redacted example</a>.
      </p>
    </section>
  )
}

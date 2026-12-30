import programs from '@/data/affiliate/programs.json'
import { partnerWorkflows } from '@/lib/affiliates/partner-workflows'

export default function PartnerWorkflows() {
  const links = partnerWorkflows(programs.programs)

  return (
    <section aria-labelledby="partner-workflows" className="mx-auto max-w-3xl px-4 pb-14 text-zinc-100 sm:px-6 lg:px-8">
      <h2 id="partner-workflows" className="text-2xl font-semibold tracking-tight">Five tools and a test for each</h2>
      <p className="mt-3 mb-6 leading-relaxed text-zinc-300">
        Before you commit to a subscription, run a small test with a result you can check yourself.
      </p>
      <ul className="divide-y divide-white/15 border-y border-white/15">
        {links.map(link => (
          <li key={link.name} className="grid gap-3 py-5 sm:grid-cols-[1fr_10rem] sm:gap-6">
            <div>
              <h3 className="font-semibold">{link.task}</h3>
              <p className="mt-1 text-sm leading-relaxed text-zinc-300">{link.example}</p>
            </div>
            <div>
              <p className="mb-1.5 text-xs leading-relaxed text-zinc-300">
                {link.sponsored ? 'Affiliate link. I may earn a commission if you buy through it.' : 'Direct link'}
              </p>
              <a
                href={link.href}
                rel={link.sponsored ? 'sponsored noopener' : 'noopener'}
                className="inline-block py-1 font-medium text-emerald-200 underline underline-offset-4 focus-visible:outline focus-visible:outline-offset-4"
              >
                Open {link.name}
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-zinc-300">
        For a worked example, try the{' '}
        <a className="text-emerald-200 underline underline-offset-4" href="/guides/elevenlabs-voice-guide">
          voice briefing guide
        </a> or the{' '}
        <a className="text-emerald-200 underline underline-offset-4" href="/blog/apify-mcp-vs-actor-api">price comparison test</a>.
        When the handoff between tools is the hard part,{' '}
        <a className="text-emerald-200 underline underline-offset-4" href="/contact">send me a redacted example</a>.
      </p>
    </section>
  )
}

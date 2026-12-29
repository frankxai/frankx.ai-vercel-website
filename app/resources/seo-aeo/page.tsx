import Image from 'next/image'
import KeywordLab from '@/components/search-intelligence/KeywordLab'
import Link from 'next/link'
import { ArrowRight, Download, FileJson, FileText, Table2 } from 'lucide-react'
import { createMetadata } from '@/lib/seo'
import programs from '@/data/affiliate/programs.json'
import { resolveProgramDestination } from '@/lib/affiliates/resolve-destination'
import EvidenceBrief from '@/components/search-intelligence/EvidenceBrief'

export const metadata = createMetadata({
  title: 'SEO and AEO playbooks for AI-assisted website work',
  description: 'Compare saved keyword reports, check AI citations and decide what to change on one page. Try the interactive lab and download four skills and a brief.',
  path: '/resources/seo-aeo',
})

const skills = [
  ['search-page-decision', 'Choose a page edit', 'Map a reader task to an existing URL and explain which alternative you ruled out.'],
  ['compare-keyword-exports', 'Compare keyword reports', 'Check the same phrases in both files and keep missing estimates visible.'],
  ['audit-ai-citations', 'Check an AI citation', 'Trace one claim to the passage that supports it and record failed captures.'],
  ['review-affiliate-placement', 'Review a commercial link', 'Check the disclosure, link destination and expiry behavior before release.'],
]

const sources = [
  {
    name: 'DataForSEO Labs',
    href: 'https://docs.dataforseo.com/v3/dataforseo_labs/google/keyword_overview/live/',
    quote: 'The data is based on Google Ads API.',
    action: 'Use keyword_info.search_volume. Save the export date, since earlier estimates can change. Keep optional clickstream estimates separate.',
  },
  {
    name: 'Semrush',
    href: 'https://www.semrush.com/knowledge-base/en/articles/18179662-what-is-search-volume-in-semrush',
    quote: 'The data used for volume calculation is not split by device.',
    action: 'Use the national Volume field. Semrush averages twelve months and combines devices. A mobile-only report would change the comparison.',
  },
  {
    name: 'Google Search Central',
    href: 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide',
    quote: 'Provide a unique point of view',
    action: 'For a brief, show the edit you rejected and the evidence that ruled it out. A reader can then check whether your reasoning applies to their page.',
  },
]

const reading = [
  { href: '/blog/apify-mcp-vs-actor-api', label: 'Page research', title: 'Choose Apify MCP or the Actor API', detail: 'Inspect equivalent requests, model event costs and download an offline starter. The live integration remains untested.' },
  { href: '/resources/seo-aeo/workflow', label: 'The complete workflow', title: 'From search data to a reviewed website change', detail: 'Choose a page, collect the evidence, brief your assistant and check what it produces.' },
  { href: '/resources/seo-aeo/semrush-mcp', label: 'Data access', title: 'Connect Semrush MCP with a bounded research task', detail: 'Check access, discover reports and preserve the result. Documentation reviewed; paid-account execution is untested.' },
  { href: '/blog/aeo-playbook-get-cited-by-ai-2026', label: 'Measurement', title: 'Investigate AI citations with a repeatable question panel', detail: 'Keep mentions, citations, recommendations and referrals distinguishable.' },
  { href: '/blog/aeo-knowledge-graph-2026', label: 'Content relationships', title: 'Connect pages and the evidence behind them', detail: 'Use a content graph when it improves retrieval and maintenance decisions.' },
]

const downloads = [
  { file: 'content-brief.md', name: 'Content brief', detail: 'Reader, evidence, permissions and acceptance in one editable file.', icon: FileText },
  { file: 'evidence-record.json', name: 'Evidence record', detail: 'A blank record that keeps missing values explicitly unknown.', icon: FileJson },
  { file: 'measurement-log.csv', name: 'Measurement log', detail: 'A spreadsheet-ready header for your own observations.', icon: Table2 },
  { file: 'experiment-protocol.md', name: 'Experiment protocol', detail: 'Define the comparison, observation window and stop rule.', icon: FileText },
]

export default function SearchResourcesPage() {
  const referral = resolveProgramDestination('dataforseo', programs.programs)
  const disclosure = programs.programs.find(entry => entry.tool === 'DataForSEO')?.disclosure
  const showReferral = referral?.sponsored && referral.href === '/go/dataforseo' && disclosure?.trim()

  return (
    <main id="main" className="bg-[#0a0a0b] text-white">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-300"><Link href="/resources" className="underline underline-offset-4">Resources</Link><span aria-hidden="true" className="mx-3">/</span>SEO and AEO</nav>
        <header className="grid items-start gap-10 border-b border-white/10 pb-14 pt-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Search and website practice</p>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">Turn two search reports into one page decision.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">You open an SEO brief, get to “Why this edit?” and pause. Would a worked example help? Compare three searches, then see what the numbers leave out.</p>
            <a href="#keyword-comparison" className="mt-8 mr-4 inline-flex items-center gap-3 sm:mr-0 rounded-full bg-emerald-300 px-6 py-3 font-semibold text-[#0a0a0b] hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300">Try the search lab<ArrowRight aria-hidden="true" size={18} /></a>
            <Link href="/resources/seo-aeo/workflow" className="inline-flex min-h-11 items-center underline underline-offset-4 sm:ml-4">Read the workflow</Link>
            <p className="mt-5 text-sm leading-6 text-slate-400">15 minutes with saved files or a synthetic example. No paid requests.</p>
            <nav aria-label="On this page" className="mt-2 flex flex-wrap gap-x-5 text-sm text-emerald-200">
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#citation-check">AI citation check</a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#downloads">Templates</a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#search-skills">AI skills</a>
            </nav>
          </div>
          <figure className="min-w-0 self-center">
            <Image src="/images/blog/studio-2027/frankx-studio-architect-workbench-hero.webp"
              width={1600} height={900} sizes="(min-width: 1152px) 550px, (min-width: 1024px) 48vw, 100vw"
              priority alt="Mini Frank builds a model with two small robots and a red lobster at a canal-side workbench."
              className="aspect-video w-full rounded-3xl border border-white/15" />
            <figcaption className="mt-4 max-w-lg text-base leading-7 text-slate-300">A drawing tells you what to build. A model shows you which part doesn’t fit. Try filling in the <a href="#downloads" className="text-emerald-200 underline underline-offset-4">blank brief</a> before you change it.</figcaption>
          </figure>
        </header>

        <article id="keyword-comparison" aria-labelledby="comparison-title" className="scroll-mt-28 border-b border-white/10 py-14">
          <p className="mb-3 font-mono text-sm text-emerald-300">Search lab · 01</p>
          <h2 id="comparison-title" className="text-3xl font-semibold tracking-tight">DataForSEO vs Semrush for one page decision</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-200">Start with the three English phrases below. The example deliberately reverses the order of the first two. Does that change your edit? Switch to your own files to test the same question.</p>
          <ol className="mt-5 max-w-3xl list-decimal space-y-3 pl-5 leading-7 text-slate-300 marker:text-emerald-300">
            <li>Write down your decision first. Give yourself 15 minutes. Use up to three rows per saved Keyword Overview report. Missing a file? Record the gap and stop.</li>
            <li>Review each report independently. Compare the order of phrases present in both. Leave missing estimates blank and keep each provider’s figures separate.</li>
            <li>Check your judgment against one reader observation. Search demand alone can’t tell you which field needs an example.</li>
          </ol>
          <KeywordLab />
          <details className="mt-6 rounded-2xl border border-white/15 p-5">
            <summary className="cursor-pointer text-lg font-semibold">See a completed field from the brief</summary>
            <p className="mt-5 font-medium text-emerald-200">Reason the selected change is preferable</p>
            <p className="mt-2 max-w-3xl leading-7 text-slate-200">I’d fill in one field beside the original template. A second download would ask you to choose between two files before you’d written a word. I’d keep the example only if readers could then explain why they chose their edit.</p>
            <p className="mt-3 text-slate-400">Illustrative answer. Reader outcomes are still unknown.</p>
          </details>
          <div className="mt-6 border-t border-white/10 pt-5 leading-7">
            <p className="text-slate-300">I haven’t run a paid comparison. Both reports are optional for the practice case.</p>
            {showReferral && (
              <p id="dataforseo-disclosure" className="mt-3 font-medium text-slate-100">{disclosure}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-x-6 text-emerald-300">
              <Link href="/resources/seo-aeo/semrush-mcp" className="inline-flex min-h-11 items-center underline underline-offset-4">Read the Semrush access guide</Link>
              {showReferral && (
                <Link href="/go/dataforseo" prefetch={false} rel="sponsored noopener" aria-describedby="dataforseo-disclosure" className="inline-flex min-h-11 items-center underline underline-offset-4">Visit DataForSEO (affiliate link)</Link>
              )}
            </div>
          </div>
        </article>

        <section aria-labelledby="methods-heading" className="border-b border-white/10 py-14">
          <h2 id="methods-heading" className="text-3xl font-semibold tracking-tight">How to read the numbers</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">I checked these excerpts against the original guides on 29 December 2026. Use the same report month for both sources. Their averages can cover many months.</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {sources.map(source => <figure key={source.href} className="border-t border-emerald-200/30 pt-5">
              <blockquote className="text-xl font-medium leading-8">“{source.quote}”</blockquote>
              <figcaption className="mt-3"><a href={source.href} className="text-emerald-200 underline underline-offset-4">{source.name} documentation</a></figcaption>
              <p className="mt-4 leading-7 text-slate-300">{source.action}</p>
            </figure>)}
          </div>
          <p className="mt-8 max-w-3xl leading-7 text-slate-300">One more check before you edit. The <a href="https://developers.google.com/webmaster-tools/v1/searchanalytics/query" className="text-emerald-200 underline underline-offset-4">Search Console API can omit rows</a>. A missing query leaves the question open. Ask a reader to fill in the brief and watch where they pause.</p>
        </section>

        <section id="citation-check" aria-labelledby="citation-heading" className="scroll-mt-28 border-b border-white/10 py-14">
          <p className="mb-3 font-mono text-sm text-emerald-300">Search lab · 02</p>
          <h2 id="citation-heading" className="text-3xl font-semibold tracking-tight">Does the citation support the claim?</h2>
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-[#111517] p-5 leading-7 sm:p-7">
              <p className="text-sm font-medium text-amber-200">Practice case · synthetic data</p>
              <p className="mt-3 text-xl font-medium leading-8">Can I call all 150 searches for “SEO brief example” US mobile searches?</p>
              <p className="mt-4 text-slate-300">The draft cites the <a href={sources[1].href} className="text-emerald-200 underline underline-offset-4">Semrush volume guide</a>. What would you feel comfortable publishing?</p>
              <details id="citation-answer" className="mt-4 border-t border-white/15 pt-3">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-emerald-200">Check your reasoning</summary>
                <p className="mt-3">No. Semrush combines devices. The figure of 150 comes from the original practice case, and the guide gives no estimate for that phrase.</p>
                <p className="mt-3 text-slate-300">I’d describe the combined monthly average. A dated US report could support a figure for that phrase. A mobile claim would still need separate device evidence.</p>
              </details>
            </div>
            <div className="space-y-4 leading-7 text-slate-300">
              <h3 className="text-xl font-semibold text-white">Choose the right evidence</h3>
              <p>To find a page in an answer, check the source URLs in <a className="text-emerald-200 underline underline-offset-4" href="https://docs.dataforseo.com/v3/ai_optimization/llm_mentions/search_mentions/live/">DataForSEO LLM Mentions</a>. A brand name in the text counts separately. Read the passage behind the link before marking the claim as supported.</p>
              <p>To repeat a buyer’s question, compare saved <a className="text-emerald-200 underline underline-offset-4" href="https://docs.dataforseo.com/v3/ai_optimization/llm_responses/overview/">LLM Responses</a> or use existing reports from <a className="text-emerald-200 underline underline-offset-4" href="https://www.semrush.com/knowledge-base/en/articles/18184324-where-does-the-data-in-semrush-s-ai-visibility-toolkit-come-from">Semrush Prompt Tracking</a> or <a className="text-emerald-200 underline underline-offset-4" href="https://ahrefs.com/academy/how-to-use-brand-radar/custom-prompts">Ahrefs Brand Radar</a>. Hold the wording, platform and market fixed.</p>
              <p>Say you planned three captures. One failed and one of the two answers cited your page. Record completion as 2/3 and citation as 1/2. Leave support unknown until you check the passage.</p>
              <a href="#search-skills" className="inline-flex min-h-11 items-center gap-2 font-medium text-emerald-200 underline underline-offset-4">Get the citation audit skill<ArrowRight aria-hidden="true" size={16} /></a>
            </div>
          </div>
        </section>

        <section aria-labelledby="reading-title" className="py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Choose your task</p>
          <h2 id="reading-title" className="mt-3 text-3xl font-semibold tracking-tight">Read, then make something useful.</h2>
          <div className="mt-8 divide-y divide-white/10">
            {reading.map((item, index) => <article key={item.href} className="grid gap-3 py-7 sm:grid-cols-[11rem_1fr] sm:gap-8"><p className="font-mono text-xs leading-6 text-emerald-300">0{index + 1} / {item.label}</p><div><h3 className="text-xl font-semibold leading-7"><Link href={item.href} className="underline decoration-white/25 underline-offset-4 hover:decoration-emerald-300">{item.title}</Link></h3><p className="mt-3 max-w-2xl leading-7 text-slate-300">{item.detail}</p></div></article>)}
          </div>
        </section>

        <section aria-labelledby="sources-title" className="border-t border-white/10 py-16">
          <h2 id="sources-title" className="text-3xl font-semibold tracking-tight">Choose data for the decision.</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <div><h3 className="text-lg font-semibold">Your search performance</h3><p className="mt-3 leading-7 text-slate-300">Use the first-party reports available for your website. Record the period and missing coverage before interpreting a trend.</p></div>
            <div><h3 className="text-lg font-semibold">Market estimates</h3><p className="mt-3 leading-7 text-slate-300">I’d start with a saved Semrush report for a single edit. For a recurring comparison, I’d use structured DataForSEO Labs rows and archive the field names, scope and dates.</p></div>
            <div><h3 className="text-lg font-semibold">Page content</h3><p className="mt-3 leading-7 text-slate-300">Use Firecrawl, a specified Apify Actor or a self-hosted crawler to inspect pages. Extraction alone cannot tell you search demand.</p></div>
          </div>

        </section>

        <section id="downloads" aria-labelledby="downloads-title" className="scroll-mt-28 border-t border-white/10 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Free working files</p>
          <h2 id="downloads-title" className="mt-3 text-3xl font-semibold tracking-tight">Keep the method. Use your own data.</h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">Download the blank files directly. They contain no measured results, account keys or hidden installation steps.</p>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {downloads.map(({ file, name, detail, icon: Icon }) => <li key={file} className="border-b border-white/10 py-6"><a href={`/downloads/seo-aeo/${file}`} download className="inline-flex min-h-11 items-center gap-3 text-lg font-semibold underline decoration-white/25 underline-offset-4 hover:decoration-emerald-300"><Icon aria-hidden="true" size={20} className="text-emerald-300" />{name}<Download aria-hidden="true" size={16} /></a><p className="mt-2 leading-7 text-slate-300">{detail}</p><p className="mt-2 font-mono text-xs text-slate-400">{file}</p></li>)}
          </ul>
        </section>

        <EvidenceBrief />

        <section aria-labelledby="skills-title" id="search-skills" className="scroll-mt-28 border-t border-white/10 py-14">
          <h2 id="skills-title" className="text-3xl font-semibold tracking-tight">Four skills for your AI assistant</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">Each Markdown file includes the inputs, a prompt and a check for the result. Review the instructions first. Use redacted files in an offline session with external tools disabled.</p>
          <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
            {skills.map(([slug, name, detail]) => <li className="border-t border-white/15 py-5" key={slug}>
              <a href={`/skills/${slug}/SKILL.md`} download={`${slug}.md`} className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-emerald-200 underline underline-offset-4">{name}<Download aria-hidden="true" size={17} /></a>
              <p className="mt-1 leading-7 text-slate-300">{detail}</p>
            </li>)}
          </ul>
        </section>

        <section aria-labelledby="experiments-title" className="border-t border-white/10 py-16">
          <h2 id="experiments-title" className="text-3xl font-semibold tracking-tight">Experiments worth repeating.</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">Use these protocols to test your own workflow. They are proposed comparisons; this page reports no winning tool or search uplift.</p>
          <div className="mt-8 space-y-4">
            <details className="rounded-2xl border border-white/15 p-5"><summary className="cursor-pointer text-lg font-semibold">Prompt-only research versus a sourced brief</summary><p className="mt-4 max-w-3xl leading-7 text-slate-300">Give both arms the same task, model and time allowance. Change only the evidence access. Review source support, accepted output, cost and human correction time. Record failures as well as successes.</p></details>
            <details className="rounded-2xl border border-white/15 p-5"><summary className="cursor-pointer text-lg font-semibold">Hosted extraction versus a self-hosted crawler</summary><p className="mt-4 max-w-3xl leading-7 text-slate-300">Freeze a permitted URL set and manually label the required fields. Compare accuracy, missing fields, retries, runtime cost and maintenance effort. Hold the demand-data source constant.</p></details>
          </div>
        </section>

        <footer className="border-t border-white/10 pt-8 text-sm leading-7 text-slate-400">Editorial revision: 29 December 2026. Search outcomes remain unmeasured here. <Link href="/blog/seo-aeo-optimization-acos" className="text-slate-200 underline underline-offset-4">Read the corrected ACOS content workflow.</Link></footer>
      </div>
    </main>
  )
}

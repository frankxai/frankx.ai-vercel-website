import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { ConnectPanel } from '@/components/mcp/ConnectPanel'
import { CONNECT_SNIPPETS, ENDPOINT_CHECKED, PROTOCOL_ROWS, TOOL_DIRECTORY } from '@/lib/mcp/connect-directory'
import { MCP_ENDPOINT } from '@/lib/mcp-server-card'
import { createMetadata } from '@/lib/seo'

export const metadata = createMetadata({
  title: 'Connect your agent to frankx.ai over MCP',
  description:
    'One read-only MCP endpoint for frankx.ai: search the site, read articles, list products and offers. Copy the snippet for Claude Code, Codex, Cursor and more.',
  path: '/mcp',
  keywords: ['frankx mcp server', 'model context protocol', 'mcp quick connect', 'claude code mcp', 'codex mcp', 'cursor mcp'],
})

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]'
const textLink = `text-emerald-300 underline decoration-emerald-300/40 underline-offset-4 hover:decoration-emerald-300 ${focusRing} rounded-sm`

const DISCOVERY = [
  { href: '/.well-known/mcp/server-card.json', label: 'Server card', note: 'Identity and transport, as application/mcp-server-card+json. It lists no tools; those are read from the live server.' },
  { href: '/.well-known/ai-catalog.json', label: 'AI catalog', note: 'The domain entry that points at the server card.' },
  { href: '/llms.txt', label: 'llms.txt', note: 'The site as a plain-text map for language models.' },
  { href: '/openapi.json', label: 'OpenAPI', note: 'The public read routes outside MCP.' },
] as const

const BOUNDARIES = [
  'Every tool is read-only. No tool sends a message, books a call or takes a payment; a person does that on the page a result links to.',
  'Anonymous use is limited to 30 requests a minute per address. A 429 means wait a minute and retry.',
  'The server keeps no session. Each POST is answered on its own, and a GET that asks for an event stream gets 405.',
  'No model runs on this endpoint and nothing you send is stored by it.',
] as const

export default function McpConnectPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-32 sm:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-emerald-300">Model Context Protocol</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Connect your agent to frankx.ai
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">
          One endpoint gives your agent six read-only tools: search the site, read an article in full, list products,
          and find the right way to work with Frank Riemer. It needs no key and no account. Nothing is sent, booked or
          paid for.
        </p>
      </header>

      <section aria-labelledby="connect" className="mt-10">
        <h2 id="connect" className="sr-only">Connect</h2>
        <ConnectPanel endpoint={MCP_ENDPOINT} snippets={CONNECT_SNIPPETS} />
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Endpoint checked with curl on {ENDPOINT_CHECKED}. Each snippet follows that client&rsquo;s own documentation as
          read on the same day; if a client has since changed its format, the endpoint and the &ldquo;Any client&rdquo;
          block still apply.
        </p>
      </section>

      <section aria-labelledby="tools" className="mt-20">
        <h2 id="tools" className="text-2xl font-semibold tracking-tight text-white">What your agent can call</h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-300">
          The live list comes from <code className="font-mono text-slate-100">tools/list</code>. These are the six it
          returns today.
        </p>
        <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {TOOL_DIRECTORY.map((tool) => (
            <div key={tool.name} className="grid gap-2 py-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:gap-8">
              <dt>
                <span className="block text-base font-medium text-white">{tool.title}</span>
                <code className="mt-1 block break-all font-mono text-sm text-emerald-300">{tool.name}</code>
              </dt>
              <dd className="text-base leading-relaxed text-slate-300">{tool.does}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="protocol" className="mt-20">
        <h2 id="protocol" className="text-2xl font-semibold tracking-tight text-white">Protocol versions</h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-300">
          Four revisions are answered. The newest is served by a thin layer in front of the MCP SDK, which covers
          discovery and the tool methods this server has.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[28rem] text-left text-base">
            <thead className="border-b border-white/10 text-sm text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Revision</th>
                <th scope="col" className="px-5 py-3 font-medium">How a client reaches it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {PROTOCOL_ROWS.map((row) => (
                <tr key={row.version}>
                  <th scope="row" className="whitespace-nowrap px-5 py-4 font-mono text-sm font-normal text-white">{row.version}</th>
                  <td className="px-5 py-4 text-slate-300">{row.reachedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          A request for any other revision gets error -32022 with this list in it.
        </p>
      </section>

      <section aria-labelledby="boundaries" className="mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 id="boundaries" className="text-2xl font-semibold tracking-tight text-white">Limits and boundaries</h2>
          <ul className="mt-5 space-y-4 text-base leading-relaxed text-slate-300">
            {BOUNDARIES.map((line) => (
              <li key={line} className="border-l border-emerald-400/50 pl-4">{line}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Discovery files</h2>
          <ul className="mt-5 space-y-4">
            {DISCOVERY.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={`${textLink} font-mono text-sm`}>{item.href}</a>
                <p className="mt-1 text-base leading-relaxed text-slate-300"><span className="text-white">{item.label}.</span> {item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="next" className="mt-20 rounded-2xl border border-white/10 p-6 sm:p-8">
        <h2 id="next" className="text-2xl font-semibold tracking-tight text-white">See what happens when a tool is not read-only</h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-300">
          The agent studio plays a scripted run as AG-UI events and stops at an approval request before an email is
          sent. It calls no model and sends nothing.
        </p>
        <Link
          href="/agent-studio"
          className={`mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 text-base font-semibold text-slate-950 transition-colors hover:bg-slate-200 ${focusRing}`}
        >
          Open the agent studio
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <p className="mt-6 text-sm leading-relaxed text-slate-400">
          Building your own server? The <Link href="/developers" className={textLink}>developer notes</Link> cover how
          this one is put together, and <Link href="/ai-architecture" className={textLink}>AI architecture</Link> holds
          the blueprints.
        </p>
      </section>
    </main>
  )
}

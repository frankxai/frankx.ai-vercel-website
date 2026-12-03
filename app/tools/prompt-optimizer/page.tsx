import Link from 'next/link'

import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import { createMetadata } from '@/lib/seo'
import { PromptOptimizerClient } from './PromptOptimizerClient'

const DESCRIPTION =
  'Type what you want in one sentence. The tool finds the parts a model would have to guess, asks you for them, and lays the prompt out for Claude, GPT, Gemini, an open-weights model, or an agent. Free, no account, runs in your browser.'

export const metadata = createMetadata({
  title: 'Prompt Optimizer — Turn One Sentence Into a Structured Prompt',
  description: DESCRIPTION,
  path: '/tools/prompt-optimizer',
})

export default function PromptOptimizerPage() {
  return (
    <main className="min-h-screen bg-void pt-24 pb-20 text-white">
      <JsonLd
        type="WebPage"
        data={{
          name: 'FrankX Prompt Optimizer',
          description: DESCRIPTION,
          url: 'https://www.frankx.ai/tools/prompt-optimizer',
        }}
      />

      <div className="mx-auto max-w-6xl px-6">
        <Breadcrumbs
          items={[
            { label: 'Tools', href: '/tools' },
            { label: 'Prompt Optimizer', href: '/tools/prompt-optimizer' },
          ]}
        />

        <header className="mb-12 max-w-3xl">
          <p className="font-mono text-xs text-emerald-300">Instrument 07 · Free, no account</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Prompt Optimizer
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Most prompts that disappoint leave out the same things: who the answer is for, what shape it
            should take, and how you will judge it. Type what you want in one sentence. I check it for six
            parts, ask you for the ones that are missing, and lay the result out for the model you use.
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            It runs on fixed rules in your browser. No model reads your text, so the result is the same
            every time and it cannot tell you whether your idea is good.
          </p>
        </header>

        <PromptOptimizerClient />

        <section aria-labelledby="engine-api-title" className="mt-16 max-w-3xl border-t border-white/5 pt-10">
          <h2 id="engine-api-title" className="font-display text-xl font-semibold text-white">
            Use it from your own code
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            The same rules answer over HTTP. No key. Send a POST with your sentence and read the prompt,
            the missing parts, and the questions back as JSON.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-black/70 p-4 font-mono text-xs leading-relaxed text-slate-200">
            <code>{`curl -X POST https://www.frankx.ai/api/v1/prompt-engine \\
  -H "Content-Type: application/json" \\
  -d '{"intention":"Summarize this contract for my client","target":"claude"}'`}</code>
          </pre>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <a
              href="/api/v1/prompt-engine"
              className="text-emerald-300 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              Read the request and response fields
            </a>
            <Link
              href="/prompt-library"
              className="underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              Browse finished prompts in the library
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

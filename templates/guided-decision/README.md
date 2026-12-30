# Guided decision

One question at a time, a free and honest answer, then one offer that fits. The page behind
[frankx.ai/decide](https://www.frankx.ai/decide), taken apart so you can build your own.

You get a page, a brief the visitor can download or share, a request form, and an MCP server so that AI assistants
can answer the same questions and prepare a request. Everything comes from one file.

## Install

In a Next.js App Router project:

```bash
npx shadcn@latest add https://www.frankx.ai/r/guided-decision.json
```

Then add a page. The config holds functions, so it is imported on the client:

```tsx
// app/decide/Decide.tsx
'use client'
import { GuidedDecision } from '@/components/guided-decision/GuidedDecision'
import { config } from '@/lib/guided-decision/config'

export const Decide = () => <GuidedDecision config={config} />
```

```tsx
// app/decide/page.tsx
import { Decide } from './Decide'

export const metadata = { title: 'Your title', description: 'What people get, in one sentence' }
export default function Page() { return <Decide /> }
```

## Make it yours

Edit `lib/guided-decision/config.ts`:

1. **One reader, one decision.** Write the title as what they will know afterwards.
2. **Three to five questions.** Only ask what changes the answer. Give every number question an `after` line, so people learn something at each step.
3. **The rule in `decide`.** Start with the case where they should not buy from you. That answer earns the trust for the others.
4. **Offers from free to most expensive.** Each result names one. Replace every example price.
5. **Seven colours** at the top of `guided-decision.css`, and a picture if you own one.

Set `endpoint` to a route that receives `{ offer, name, email, message, consent }`. Without it, the form opens an email.

## Let your agent do it

Paste this into Claude Code, Codex or Cursor after the install:

> Read lib/guided-decision/config.ts and components/guided-decision/README.md. Ask me who my customer is, what they are deciding, what I sell and at what price, and when they should not buy from me. Then rewrite config.ts. Use only prices and facts I gave you. Try every combination of answers, check that no result has a wrong number, and show me the five most different results before you publish anything.

## Rules it keeps

- No price before the answer, and no email needed for it.
- Answers stay in the browser. In a link they sit behind the `#`, so they do not reach your server.
- An assistant can prepare a request. Only a person can send it.
- It works with a keyboard, on a phone and with motion turned off.

## Before you publish

- Put a rate limit in front of `app/api/guided-decision/mcp`.
- Check what you must tell people about price, tax and privacy where you sell.
- Connect it to an assistant: `claude mcp add --transport http mine https://your-site/api/guided-decision/mcp`

MIT licence.

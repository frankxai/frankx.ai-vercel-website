---
title: "Agent-ready web design in 2026: Next.js 16, WebMCP, headless UI behaviors, and shadcn registries"
description: "How to architect Next.js 16 applications that render instant semantic HTML for people while exposing RFC 9727 API linksets, MCP Server Cards, Vary: Accept Markdown, and fail-closed W3C WebMCP tools."
date: '2026-12-14'
updated: '2026-12-14'
author: 'Frank Riemer'
category: 'AI Architecture'
tags:
  - 'nextjs-16'
  - 'webmcp'
  - 'mcp'
  - 'shadcn-registry'
  - 'rfc-9727'
  - 'agentic-web'
keywords:
  - 'agent-ready web design 2026'
  - 'W3C WebMCP document.modelContext'
  - 'Next.js 16 agent architecture'
  - 'shadcn registry v2'
  - 'RFC 9727 api-catalog'
  - 'MCP server card'
  - 'Vary Accept text/markdown'
decisions:
  - audience: 'SaaS founders and documentation owners'
    call: 'adopt'
    because: 'Publishing /.well-known/api-catalog (RFC 9727), /.well-known/mcp.json, and /llms.txt alongside server-rendered HTML gives retrieval and coding clients deterministic endpoints instead of brittle DOM scraping.'
    source: 'https://www.rfc-editor.org/rfc/rfc9727.html'
  - audience: 'Frontend engineers building interactive Next.js 16 apps'
    call: 'adopt'
    because: 'Separating headless state machines (popup, selection, roving focus, and deep-frozen agent containers) from JSX lets human clicks and W3C WebMCP document.modelContext calls execute the exact same validated transition.'
    source: 'https://webmachinelearning.github.io/webmcp/'
  - audience: 'Design system and component library authors'
    call: 'adopt'
    because: 'Distributing zero-dependency TypeScript primitives and reference blocks through shadcn Registry v2 (/r/registry.json) lets builders copy inspectable source directly into their own repo without wrapper lock-in.'
    source: 'https://ui.shadcn.com/docs/registry'
  - audience: 'Checkout, billing, and account credential flows'
    call: 'skip'
    because: 'Public browser and MCP tools must never read cookies, touch Web Storage, or execute money movement. Keep payments, credentials, and external messages behind explicit human confirmation.'
    source: 'https://modelcontextprotocol.io'
faqs:
  - question: 'How does W3C WebMCP resolve its browser context?'
    answer: 'Per the W3C WebMCP specification (https://webmachinelearning.github.io/webmcp/#modelcontext), resolve document.modelContext first and fall back to navigator.modelContext, guarding both checks during Next.js server rendering.'
  - question: 'Why is Vary: Accept mandatory when serving text/markdown?'
    answer: 'When a route can return either text/html or text/markdown based on the request Accept header, omitting Vary: Accept causes CDN edge caches to store one representation and serve raw Markdown to human visitors or HTML chrome to retrieval clients.'
  - question: 'What is the schema character limit on an MCP Server Card description?'
    answer: 'Keep the description field in /.well-known/mcp.json at or under 95 characters so it stays safely below the 100-character ceiling enforced by the MCP Server Card JSON Schema.'
  - question: 'Why must createAgent freeze every snapshot and receipt?'
    answer: 'If get state(), snapshot(), query(), or act() returns a live reference to internal nested objects or arrays, a caller can mutate state directly and bypass your allow() policy and JSON-Schema checks. Cloning with structuredClone and recursively applying Object.freeze closes that hole.'
---

A modern web page has two simultaneous readers: a person scanning the screen in a browser and a software agent reading over HTTP or interacting through browser tool APIs. When those two paths fight each other, both degrade. Heavy client-only bundles hide primary prose from HTTP retrieval bots, while ad-hoc DOM automation breaks the moment a class name changes.

You can inspect and test the working implementation of every pattern in this guide inside the [Agent-ready web studio](/agent-ready), or install the components directly from `/r/registry.json` on the [templates hub](/templates). For a terminal-first verification sequence on an existing site, pair this guide with the [8-step AI-agent website audit](/guides/ai-agent-ready-website-checklist).

---

## The six-pillar architecture at a glance

![One URL, Two Audiences: Human Track vs Agent Track and Fail-Closed Human Approval](/images/agent-ready/one-url-two-audiences.jpg)

An agent-ready web surface does not require a new database or a heavy runtime dependency. In Next.js 16, six small architectural contracts cover discovery, rendering, state transitions, and safety:

| Pillar | Surface / Header | Engineering requirement | Failure mode if omitted |
|---|---|---|---|
| **1. Retrieval posture** | `/robots.txt` + `/llms.txt` | Permit search bots (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`) on public pages; publish canonical Markdown links | Search answers miss your primary documentation and product pages |
| **2. Semantic SSR** | Initial HTML + JSON-LD | Render `<h1>`, prose, self-canonical, and inline `application/ld+json` with `opacity: 1` first paint | Non-JS HTTP clients see empty layout shells or invisible hero text |
| **3. Dual-format negotiation** | `Accept: text/markdown` + `Vary: Accept` | Serve stripped Markdown to agents and partition CDN cache entries by `Accept` | CDN cache poisoning or wasted context tokens on nav chrome |
| **4. Protocol discovery** | `/.well-known/mcp.json` + `/.well-known/api-catalog` | Valid MCP Server Card (`description` `<= 95` chars) + [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html) `application/linkset+json` | Agents scrape HTML tables instead of calling typed read-only endpoints |
| **5. Portable UI & skills** | `/r/registry.json` + `/.well-known/agent-skills/` | [shadcn Registry v2](https://ui.shadcn.com/docs/registry) items (`dependencies: []`) + portable `SKILL.md` | Builders cannot adopt your UI contracts without vendor lock-in |
| **6. Fail-closed safety** | `allow()` + WebMCP policy | Block cookie/storage access and keep payments, credentials, and sends human-confirmed | Prompt injection escalates into data leakage or unauthorized transactions |

![The Honest Agentic Funnel: AEO/GEO, Diagnostic, DemandSignal, and Human Commerce](/images/agent-ready/honest-agentic-funnel.jpg)

---

## 1. Separate headless UI behaviors from visual styling

Visual taste and behavioral determinism belong in separate layers. When dropdown open state, keyboard roving focus, or selection logic lives trapped inside anonymous React `onClick` closures, an in-page browser agent has no clean contract to inspect or drive the interface.

Extract three zero-dependency headless primitives before writing JSX:

- **`createPopupState`**: Tracks `open`, `modal`, `triggerId`, and `lastCloseReason`, returning deterministic WAI-ARIA `aria-expanded` and `aria-controls` attributes.
- **`createSelectionState`**: Manages single or multi-select sets with `required` invariants so an empty selection cannot occur accidentally.
- **`createRovingFocusState`**: Implements WAI-ARIA roving `tabIndex` (`0` on the active item, `-1` on siblings) across horizontal or vertical lists for `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, and `End`.

On top of those primitives, wrap each interactive surface in a `createAgent({ id, initialState, actions, allow })` container. Every transition flows through `agent.act(actionName, args)`:

```ts
const snapshot = agent.snapshot()
// Deep-cloned and recursively Object.freeze()-hardened:
// mutating snapshot.state.selectedModule throws TypeError in strict mode.
```

### Enforce deep immutability on every read

A subtle bug appears when `agent.state` or `agent.snapshot()` shallow-freezes only the top-level object. Any caller holding a reference to `snapshot.state.items` could call `.push()` and mutate internal state without triggering `allow()`. Always run `deepFreeze(structuredClone(value))` on:

1. `agent.state`
2. `agent.snapshot()`
3. `agent.query(...)`
4. Every `agent.act(...)` receipt (both allowed transitions and rejected error receipts)

---

## 2. Wire W3C WebMCP with runtime schema validation

The [W3C WebMCP specification](https://webmachinelearning.github.io/webmcp/#modelcontext) defines a browser-mediated tool registration surface so an authenticated user's browser assistant can invoke structured actions declared by the active document.

Follow three engineering rules when registering WebMCP tools in Next.js 16:

1. **Primary `document.modelContext` resolution**: Resolve `(document as any).modelContext ?? (navigator as any).modelContext` inside a client lifecycle effect, falling back cleanly to a non-crashing in-memory handle during SSR or in browsers without WebMCP enabled.
2. **Runtime JSON-Schema validation**: Never trust raw arguments passed into `execute(args)`. Validate `type: 'object'`, `required` fields, `additionalProperties: false`, `enum` membership, numeric bounds, and reject `__proto__`, `constructor`, or `prototype` keys before calling `agent.act()`.
3. **Fail-closed security filter**: Reject tool registrations and runtime payloads that reference `document.cookie`, `localStorage`, `sessionStorage`, `indexedDB`, `checkout`, `payment`, `billing`, or `secret`. Public WebMCP surfaces should stick strictly to `readOnlyHint: true` queries and safe local UI navigation (`uiNavigationOnly: true`).

---

## 3. Publish honest discovery manifests under `/.well-known/`

External coding agents and search indexers probe standard discovery paths before parsing HTML:

- **`/.well-known/api-catalog`**: Defined in [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html), served with `Content-Type: application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"`. List your public `GET` endpoints alongside `service-desc` (`/openapi.json`) and `service-doc` (`/llms.txt`).
- **`/.well-known/mcp.json`**: Serves `application/mcp-server-card+json` pointing to your read-only Streamable HTTP `/api/mcp` endpoint. Keep `description` at `<= 95` characters so strict Server Card schema validators pass with margin, and compute a SHA-256 `ETag` so conditional `If-None-Match` polls return `304 Not Modified`.
- **`/.well-known/agent-card.json` (with `/.well-known/agent.json` fallback)**: Advertise public routes, WebMCP read-only tool names, and explicit `boundaries` (`publicReadOnly: true`, `requiresHumanApprovalFor: ["payments", "externalSends", "credentials"]`). Never advertise an A2A JSON-RPC transport on an HTML marketing URL unless a real `message/send` JSON-RPC handler listens at that endpoint.

---

## 4. Prevent CDN cache collisions on Markdown negotiation

Serving clean Markdown when an agent sends `Accept: text/markdown` cuts token overhead dramatically compared to raw HTML hydration payloads. Whenever a URL negotiates content format by header, inspect the response headers with `curl -sI`:

```bash
curl -sI -H "Accept: text/markdown" https://www.frankx.ai/api/homepage-markdown
```

Ensure `Vary: Accept` is present whenever a single URL can respond with either `text/html` or `text/markdown`. Without `Vary: Accept`, an upstream CDN cache key ignores the `Accept` header and can serve a cached Markdown document to the next human opening the URL in Safari or Chrome.

---

## 5. Ship distinct visual directions via shadcn Registry v2

Agent-operable interfaces do not have to look like generic grey developer consoles. Ground every template in an explicit visual reference lock before writing CSS, and keep each surface true to its own palette and material rules rather than averaging multiple references together:

1. **Blueprint flagship (`/r/agent-ready-flagship.json`)**: Light sculptural engineering (`#fafafa` canvas, `#ffffff` modules, `#171717` ink, `2px #e6e6e6` structural grid) with a `48px` `#52aeff -> #0072f5` folded-corner blueprint telemetry reveal.
2. **Obsidian launch stage (`/r/obsidian-funnel-stage.json`)**: Pure `#000000` black-glass launch surface with `#e6e4df` warm pearl typography, a selective `110deg #a7b3c4 -> #c8b993` brushed-metal headline, `#0b0b0d` double-shell cards, and a `#101630` spotlight offer panel wired for honest waitlist attribution (`/waitlist?intent=agentic-web-os`).
3. **Autonomous org workbench (`/r/sovereign-ops-workbench.json`)**: Three-pane documentation console combining a keyboard-navigable roving-focus tree, a dual-audience HTML/Markdown canvas, and a live frozen `snapshot()` inspector.

Install the shared zero-dependency runtime and any template into a Next.js 16 project using the [shadcn Registry v2](https://ui.shadcn.com/docs/registry) CLI:

```bash
npx shadcn@latest add https://www.frankx.ai/r/agent-bridge.json
npx shadcn@latest add https://www.frankx.ai/r/agent-ready-flagship.json
```

Pair the UI primitives with open `SKILL.md` definitions from [frankxai/claude-skills-library](https://github.com/frankxai/claude-skills-library) and visual reference workflows from [frankxai/awesome-design-agent-skills](https://github.com/frankxai/awesome-design-agent-skills), then verify your domain's Pillar 6 safety lock in the [Agent-ready web studio diagnostic](/agent-ready#diagnostic).

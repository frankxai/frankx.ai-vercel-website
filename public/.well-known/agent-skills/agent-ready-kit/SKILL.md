---
name: agent-ready-kit
description: Audit and upgrade Next.js 16 applications for agentic web discovery, W3C WebMCP read-only UI surfaces, headless behavior primitives, and shadcn Registry v2 distribution.
version: 1.0.0
author: Frank Riemer
license: MIT
homepage: https://www.frankx.ai/agent-ready
---

# Agent-ready web kit

Use this skill when making a Next.js 16 or modern web application legible, discoverable, and safely operable by both human visitors and AI agents.

## What this kit installs and verifies

1. **Discovery endpoints**
   - `/llms.txt` and `/llms-full.txt` curated Markdown indexes with canonical links.
   - `/.well-known/mcp.json` MCP Server Card (`description` strictly `<= 95` characters, Streamable HTTP remote).
   - `/.well-known/api-catalog` RFC 9727 `application/linkset+json` index.
   - `/.well-known/agent-card.json` (or `/.well-known/agent.json` fallback) declaring public read-only boundaries.

2. **Dual-audience content negotiation**
   - Server-rendered semantic HTML (`<h1>`, inline Schema.org `application/ld+json`, self-referencing canonicals, visible `opacity: 1` first paint).
   - `Accept: text/markdown` support paired with `Vary: Accept` response headers so CDNs cache HTML and Markdown representations separately.

3. **Deterministic headless UI and W3C WebMCP**
   - Zero-dependency behavior primitives (`createPopupState`, `createSelectionState`, `createRovingFocusState`) and `createAgent` state containers with deep-cloned, recursively frozen snapshots and action receipts.
   - W3C WebMCP registration (`document.modelContext ?? navigator.modelContext`) exposing read-only and UI-navigation tools with runtime JSON-Schema validation.

4. **Fail-closed safety boundaries**
   - Public browser and MCP tools never read `document.cookie`, `localStorage`, or `sessionStorage`.
   - Public tools never initiate checkout, payment charges, credential mutations, or external sends; money and account actions remain behind explicit human confirmation.

## Quick install via shadcn Registry v2

```bash
npx shadcn@latest add https://www.frankx.ai/r/agent-bridge.json
npx shadcn@latest add https://www.frankx.ai/r/agent-ready-flagship.json
npx shadcn@latest add https://www.frankx.ai/r/obsidian-funnel-stage.json
npx shadcn@latest add https://www.frankx.ai/r/sovereign-ops-workbench.json
```

## Verification checklist

- Confirm `curl -sI https://example.com/.well-known/mcp.json` returns `200` with `application/mcp-server-card+json`.
- Confirm `description` in `/.well-known/mcp.json` is under 95 characters and no HTML URL advertises A2A JSON-RPC transport without an actual `message/send` endpoint.
- Confirm any route negotiating `Accept: text/markdown` emits `Vary: Accept`.
- Run the 6-pillar readiness scorer at `https://www.frankx.ai/agent-ready` and verify Pillar 6 scores at least `7/10` with zero unsafe operability flags before classifying the surface as production agent-ready.

---

Built on SIP

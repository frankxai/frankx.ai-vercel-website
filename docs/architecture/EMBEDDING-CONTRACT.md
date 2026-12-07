# Starlight & FrankX Embeddable Experience Contract (`starlight.embed.v1`)

Version: `1.0.0` (2026-12-04)

This document defines the portable embedding rules shared across FrankX guides, role hubs (`/for/*`), Starlight Architecture Studio (`/architecture`), and partner documentation.

## 1. Supported Components

| Component | Import Path | Primary Input | Fallback Without JavaScript |
|---|---|---|---|
| `<LivingArchitectureEmbed />` | `@/components/embeds/LivingArchitectureEmbed` | `specId: FrankXArchitectureId` (`starlight.living_architecture.v1`) | Server-rendered `<svg>` layered orthogonal diagram + executive/principal summary visible immediately |
| `<N8nWorkflowEmbed />` | `@/components/embeds/N8nWorkflowEmbed` | `workflow: RawN8nWorkflow` parsed via `parseN8nWorkflow()` | Static HTML ordered step list + credential/env checklist + failure-handling notes |

## 2. Guarantees & Non-Negotiables

1. **SSR-First Presentation:** Initial viewport geometry is static server-rendered HTML/SVG with explicit `viewBox` and zero `opacity: 0` paint gates.
2. **Visual Preview vs Execution Separation:** Every `<N8nWorkflowEmbed />` explicitly renders `"Visual Preview Only · Non-Executable"`. Browser embeds never execute arbitrary workflows or call external webhooks automatically.
3. **Secret & Private Endpoint Fail-Closed Parser:** `parseN8nWorkflow()` throws at build/test time if inline bearer tokens, provider API keys, personal access tokens, or private RFC1918/localhost URLs are detected inside workflow definitions. Workflows must reference `$env.*` placeholders.
4. **Reduced Motion & Keyboard Accessibility:** Step-through flow trace advances discretely without continuous motion loops; every diagram node exposes `role="button"`, `tabIndex={0}`, `aria-pressed`, and keyboard activation (`Enter` / `Space`).
5. **Cross-Brand Compatibility:** Any external consumer implementing `starlight.living_architecture.v1` schema (`https://starlightintelligence.ai/schemas/living-architecture-v1.json`) can render identical specs cleanly.

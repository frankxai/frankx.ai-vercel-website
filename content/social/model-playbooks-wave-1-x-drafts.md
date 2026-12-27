# Model × Harness × Kernel — Wave 1 X Post Drafts (LOCAL ONLY)

> Status: Drafts only. **NEVER auto-post to X.** Review manually, attach the matching 1-page cheat card PNG from `public/images/guides/model-playbooks/`, publish, and paste the resulting numeric status ID into `data/x-drops.ts` (`tweetIds`).
> Voice rules applied: sentence case, zero emojis, zero banned AI-slop terms, zero internal counts, verified official specs only (checked 2026-12-27), Circle CTA via `/inner-circle`.

---

## Claude Opus 5.6 (3 drafts)

### Draft 1 — Launch breakdown (attach `claude-opus-5-6-cheat-card.png`)

Most people are pasting Anthropic's Opus 5.6 API prompting snippets straight into `CLAUDE.md`. That duplicates Claude Code's built-in loop and bloats your prefix.

Key specs verified on platform.claude.com (released Dec 21, 2026):
- `claude-opus-5-6`: 1M context, 128K max output, $4/$20 MTok, $0.20 cache read
- Adaptive thinking is always on (`output_config.effort` defaults to `medium`)
- Set `max_tokens: 128000` with streaming because thinking counts toward the cap
- Switch to 1-hour cache ($8 write) on long-command runs (~20-25% cost drop in Anthropic's testing)

Full playbook + harness matrix: https://www.frankx.ai/guides/claude-opus-5-6-prompting-guide
Free prompt sheet: https://www.frankx.ai/x/claude-opus-5-6-prompt-sheet

### Draft 2 — Failure-mode / config trap post

Three quiet ways `claude-opus-5-6` breaks production migrations:

1. Editing system prompts, dropping empty thinking blocks, or changing an MCP tool list mid-conversation triggers a prefix-check HTTP 400. Apply system edits in new threads only.
2. Leaving 30-day retention off on a non-ZDR-eligible org returns HTTP 400 (HTTP 403 on Google-managed Vertex without data sharing).
3. Nonstandard JSON Schema keywords like `nullable` return 400, and rare schema mismatches now end with `stop_reason: "schema_enforcement_failed"`.

Config table + copyable overlay: https://www.frankx.ai/guides/claude-opus-5-6-prompting-guide

### Draft 3 — Multi-harness × Starlight Kernel post

The split that actually pays off with Claude Opus 5.6:

- Direct API: `system[]` + strict JSON Schema + `1h` cache + `"Make visuals look better."` when you want sharper artifacts (+15-40% output tokens).
- Claude Code: static `CLAUDE.md` invariants + on-demand `SKILL.md` playbooks. Skip API boilerplate.
- Multi-agent stack: put Opus 5.6 in the planning and review seat, push bulk parallel work to Kimi K3.2 Flash ($0.006 cached read), and push 3D/shader/CAD codegen to GLM-5.4.

We share tested harness configs and architecture reviews weekly inside the Inner Circle: https://www.frankx.ai/inner-circle

---

## Kimi K3.2 Flash (3 drafts)

### Draft 4 — Launch breakdown (attach `kimi-k3-2-flash-cheat-card.png`)

Kimi K3.2 Flash is 1M context, native text/image/video, $0.30 input, $1.20 output, and $0.006 cached input read per MTok (98% off uncached input).

Moonshot AI also documented three honest failure modes right in the release post:
1. Overthinking at default `max` reasoning effort
2. Over-explaining even when you ask for one sentence
3. Scope overreach outside the task directory

Full playbook + `AGENTS.md` boundary lock: https://www.frankx.ai/guides/kimi-k3-2-flash-prompting-guide
Free prompt sheet: https://www.frankx.ai/x/kimi-k3-2-flash-prompt-sheet

### Draft 5 — Failure-mode / cache-bust trap post

Two settings that quietly kill Kimi K3.2 Flash's $0.006/MTok cache economics:

- Leaving `reasoning_effort` unset so routine extraction defaults to `max` (billed at $1.20/MTok output). Pin `low` or `high` before turn one.
- Toggling `reasoning_effort` mid-session. Moonshot warns that changing effort mid-conversation invalidates prefix cache hits and forces a fresh prefill.

Freeze system rules, `AGENTS.md`, and tool lists at the front. Push timestamps and diffs to the tail.

Full guide + JSON config: https://www.frankx.ai/guides/kimi-k3-2-flash-prompting-guide

### Draft 6 — Multi-harness × Starlight Kernel post

Run Kimi K3.2 Flash like Moonshot built it to run: the parallel executor under a stronger orchestrator.

- OpenCode / OmO / Ruflo: lock allowed read/write paths in `AGENTS.md` plus OS sandboxing and command approvals.
- Prompt contract: strict JSON schema or unified diff only, zero preamble, offload exact math to tools.
- Planning + review: keep Opus 5.6 or Kimi K3.1 Pro on architecture and exact-SHA checks.

Grab the starter templates and join builders sharing real multi-model stacks in the Inner Circle: https://www.frankx.ai/inner-circle

---

## GLM-5.4 (3 drafts)

### Draft 7 — Launch breakdown (attach `glm-5-4-cheat-card.png`)

GLM-5.4 takes a 750B-class base and loops 28 weight-shared middle layers twice (hybrid KV cache + sparse index reuse). Result: 1M context, 128K output, video/image/file inputs, $1.40/$4.40 MTok ($0.26 cached), up to 200 tok/s off-peak, and open weights on Hugging Face (`zai-org/GLM-5.4`).

Exact Z.ai API baseline:
- `temperature: 1`, `top_p: 0.95`
- `thinking: { type: "enabled", clear_thinking: false }`
- `stream: true` and `tool_stream: true`
- Explicit `reasoning_effort` + `max_tokens` cap

Full playbook: https://www.frankx.ai/guides/glm-5-4-prompting-guide
Free prompt sheet: https://www.frankx.ai/x/glm-5-4-prompt-sheet

### Draft 8 — Failure-mode / marathon thinking post

Open-ended prompts on GLM-5.4 can enter overly long "marathon thinking" loops before emitting runnable code.

Three fixes from Z.ai's docs:
1. Never send `thinking.type: "disabled"` (it errors; thinking is forced on).
2. Keep `clear_thinking: false` and return every prior `reasoning_content` block verbatim and in order across tool turns, or you break continuity and cache hits.
3. Pin `reasoning_effort`, cap `max_tokens`, and name one concrete runnable artifact plus its stop check.

Config sheet: https://www.frankx.ai/x/glm-5-4-prompt-sheet

### Draft 9 — Generalized Coding × Starlight Kernel post

The lane where GLM-5.4 earns a permanent seat in a founder's stack is Generalized Coding: using code as the substrate beyond CRUD apps.

- Custom GLSL shaders and interactive Three.js / WebGL scenes
- Parametric FreeCAD scripts and mechanical assemblies
- Programmatic Remotion / SVG video artifacts inspected via `image_url` frames

Pair Opus 5.6 (spec + review), GLM-5.4 (runnable visual/3D/CAD builds), and Kimi K3.2 Flash ($0.006 cached parallel workers).

Full multi-model workflow drops live inside the Inner Circle: https://www.frankx.ai/inner-circle

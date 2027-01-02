import React from 'react'

export type ArchitectureDiagramVariant =
  | 'routing-economics'
  | 'maker-checker-loop'
  | 'eval-harness-pipeline'
  | 'context-budget-layers'
  | 'local-llm-ram-matrix'
  | 'suno-v5-formula'
  | 'jarvis-three-layers'
  | 'estate-knowledge-graph'

interface ArchitectureDiagramProps {
  variant: ArchitectureDiagramVariant
  caption?: string
}

export function ArchitectureDiagram({ variant, caption }: ArchitectureDiagramProps) {
  return (
    <figure className="my-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0d11] p-4 sm:p-6">
      <div className="overflow-x-auto">
        {variant === 'routing-economics' && <RoutingEconomicsSvg />}
        {variant === 'maker-checker-loop' && <MakerCheckerLoopSvg />}
        {variant === 'eval-harness-pipeline' && <EvalHarnessPipelineSvg />}
        {variant === 'context-budget-layers' && <ContextBudgetLayersSvg />}
        {variant === 'local-llm-ram-matrix' && <LocalLlmRamMatrixSvg />}
        {variant === 'suno-v5-formula' && <SunoV5FormulaSvg />}
        {variant === 'jarvis-three-layers' && <JarvisThreeLayersSvg />}
        {variant === 'estate-knowledge-graph' && <EstateKnowledgeGraphSvg />}
      </div>
      {caption ? (
        <figcaption className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] leading-relaxed text-white/55">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

function RoutingEconomicsSvg() {
  return (
    <svg viewBox="0 0 820 330" className="w-full min-w-[640px]" role="img" aria-label="Multi-model routing and cost per verified outcome tier diagram">
      <defs>
        <marker id="arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#10b981" />
        </marker>
        <marker id="arr-cy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#06b6d4" />
        </marker>
      </defs>
      <text x="16" y="28" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Two-layer architecture · Multi-model routing economics (Dec 2026)
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Route by task difficulty and failure cost across three tiers
      </text>

      {/* Router intake */}
      <rect x="16" y="96" width="150" height="128" rx="14" fill="#111318" stroke="#272a34" />
      <text x="32" y="122" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10">INTAKE GATE</text>
      <text x="32" y="146" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="600">Task Classifier</text>
      <text x="32" y="168" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Data class (1–3)</text>
      <text x="32" y="185" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Blast radius</text>
      <text x="32" y="202" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Retry budget</text>

      {/* Arrows to tiers */}
      <path d="M166 130 L214 96" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arr-em)" fill="none" />
      <path d="M166 160 L214 160" stroke="#06b6d4" strokeWidth="1.5" markerEnd="url(#arr-cy)" fill="none" />
      <path d="M166 190 L214 226" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arr-cy)" fill="none" />

      {/* Tier 0 */}
      <rect x="220" y="70" width="335" height="58" rx="12" fill="#0f1f1a" stroke="#10b981" strokeOpacity="0.55" />
      <text x="236" y="92" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="10">Tier 0 · Mechanical build (~75–85% of volume)</text>
      <text x="236" y="112" fill="#f3f4f6" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="500">DeepSeek V4.1-Flash · Claude Haiku 5.5 · Gemini 3.8 Flash</text>

      {/* Tier 1 */}
      <rect x="220" y="138" width="335" height="58" rx="12" fill="#0d1d24" stroke="#06b6d4" strokeOpacity="0.55" />
      <text x="236" y="160" fill="#22d3ee" fontFamily="JetBrains Mono, monospace" fontSize="10">Tier 1 · Architecture and synthesis (~10–20%)</text>
      <text x="236" y="180" fill="#f3f4f6" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="500">Claude Sonnet 5.6 · GPT-6.2 Sol · Gemini 4 Neon</text>

      {/* Tier 2 */}
      <rect x="220" y="206" width="335" height="58" rx="12" fill="#1f190e" stroke="#f59e0b" strokeOpacity="0.55" />
      <text x="236" y="228" fill="#fbbf24" fontFamily="JetBrains Mono, monospace" fontSize="10">Tier 2 · Ambiguous high-stakes (~5%)</text>
      <text x="236" y="248" fill="#f3f4f6" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="500">Claude Fable 5.2 / Opus 5.6 · GPT-6.2 Astra · Gemini 4 Carbon</text>

      {/* Arrows to verifier */}
      <path d="M555 99 L608 148" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arr-em)" fill="none" />
      <path d="M555 167 L608 167" stroke="#06b6d4" strokeWidth="1.5" markerEnd="url(#arr-cy)" fill="none" />
      <path d="M555 235 L608 186" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arr-cy)" fill="none" />

      {/* Verifier */}
      <rect x="614" y="96" width="190" height="142" rx="14" fill="#111318" stroke="#10b981" strokeOpacity="0.65" />
      <text x="630" y="122" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="10">OUTCOME RECEIPT</text>
      <text x="630" y="146" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="600">Cross-Vendor Gate</text>
      <text x="630" y="168" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Tests + build + diff check</text>
      <text x="630" y="186" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Different model family</text>
      <text x="630" y="212" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="11">CPVO = (Tok + Retry + QA)</text>
      <text x="630" y="226" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="11">       / Accepted PRs</text>

      {/* Formula bar */}
      <rect x="16" y="282" width="788" height="34" rx="8" fill="#111318" stroke="#272a34" />
      <text x="30" y="303" fill="#e5e7eb" fontFamily="JetBrains Mono, monospace" fontSize="11">
        Escalate Tier N -&gt; N+1 only on: (a) deterministic check failure, (b) &gt;=10 files / schema change, (c) Data Class 1 boundary.
      </text>
    </svg>
  )
}

function MakerCheckerLoopSvg() {
  const steps = [
    { x: 16, tag: '01 ISOLATE', title: 'Git Worktree', sub: 'One branch per agent', color: '#06b6d4' },
    { x: 176, tag: '02 MAKE', title: 'Author Agent', sub: 'Vendor A (e.g. Claude)', color: '#10b981' },
    { x: 336, tag: '03 PROVE', title: 'Static Gates', sub: 'type / lint / test / build', color: '#22d3ee' },
    { x: 496, tag: '04 BREAK', title: 'Checker Agent', sub: 'Vendor B (e.g. Codex)', color: '#f59e0b' },
    { x: 656, tag: '05 GATE', title: 'Receipt / Human', sub: 'Money & merge fail closed', color: '#a78bfa' },
  ]
  return (
    <svg viewBox="0 0 820 265" className="w-full min-w-[640px]" role="img" aria-label="Maker not equal to Checker cross-vendor verification loop">
      <defs>
        <marker id="mc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#6b7280" />
        </marker>
        <marker id="mc-fail" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#ef4444" />
        </marker>
      </defs>
      <text x="16" y="28" fill="#06b6d4" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Cross-vendor verification harness · Maker != Checker
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Exact-SHA review bound to an independent model family before human approval
      </text>

      {steps.map((s, idx) => (
        <g key={s.tag}>
          <rect x={s.x} y="82" width="144" height="104" rx="14" fill="#111318" stroke={s.color} strokeOpacity="0.6" />
          <text x={s.x + 14} y="106" fill={s.color} fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">
            {s.tag}
          </text>
          <text x={s.x + 14} y="132" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="600">
            {s.title}
          </text>
          <text x={s.x + 14} y="155" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">
            {s.sub}
          </text>
          {idx < steps.length - 1 ? (
            <path d={`M${s.x + 144} 134 L${s.x + 160} 134`} stroke="#6b7280" strokeWidth="1.6" markerEnd="url(#mc-arr)" />
          ) : null}
        </g>
      ))}

      {/* Failure return path */}
      <path d="M568 186 L568 220 L248 220 L248 189" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5 4" markerEnd="url(#mc-fail)" fill="none" />
      <rect x="318" y="207" width="186" height="24" rx="6" fill="#241012" stroke="#ef4444" strokeOpacity="0.5" />
      <text x="411" y="223" textAnchor="middle" fill="#fca5a5" fontFamily="JetBrains Mono, monospace" fontSize="10">
        P0/P1 finding -&gt; fix + new SHA
      </text>
      <text x="16" y="250" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Invariant: checker reads exact headRefOid diff + full changed files; prior PASS expires the moment a new commit lands.
      </text>
    </svg>
  )
}

function LocalLlmRamMatrixSvg() {
  const rows = [
    { ram: '8 GB', model: 'Qwen 3.8 8B / Gemma 4 E4B', quant: 'Q4_K_M (~5 GB)', w: 120, color: '#06b6d4', fit: 'Chat, notes, light shell' },
    { ram: '16 GB', model: 'Qwen 3.8 14B / Gemma 4 12B', quant: 'Q4_K_M (~8.5 GB)', w: 205, color: '#10b981', fit: 'Daily local coding & RAG' },
    { ram: '32 GB', model: 'Qwen 3.8 27B / Gemma 4 31B', quant: 'Q4_K_M (~17–20 GB)', w: 300, color: '#34d399', fit: 'Strong reasoning + offline agents' },
    { ram: '64 GB+', model: 'DeepSeek V4 distill / 70B class', quant: 'Q4_K_M (~40–48 GB)', w: 400, color: '#f59e0b', fit: 'Long-context private workhorse' },
  ]
  return (
    <svg viewBox="0 0 820 265" className="w-full min-w-[640px]" role="img" aria-label="Local LLM hardware RAM to recommended model size matrix">
      <text x="16" y="28" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Local inference memory ceiling · Q4_K_M reference (Dec 2026 to 2027)
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Leave 25–30% RAM headroom for OS + KV cache before picking a weight file
      </text>

      {rows.map((r, i) => {
        const y = 78 + i * 42
        return (
          <g key={r.ram}>
            <rect x="16" y={y} width="78" height="32" rx="8" fill="#111318" stroke={r.color} strokeOpacity="0.6" />
            <text x="55" y={y + 20} textAnchor="middle" fill={r.color} fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700">
              {r.ram}
            </text>
            <rect x="108" y={y + 3} width="410" height="26" rx="6" fill="#161820" />
            <rect x="108" y={y + 3} width={r.w} height="26" rx="6" fill={r.color} fillOpacity="0.28" stroke={r.color} strokeOpacity="0.7" />
            <text x="120" y={y + 20} fill="#f3f4f6" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="600">
              {r.model}
            </text>
            <text x="532" y={y + 20} fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
              {r.quant}
            </text>
            <text x="665" y={y + 20} fill="#d1d5db" fontFamily="Inter, sans-serif" fontSize="11">
              {r.fit}
            </text>
          </g>
        )
      })}

      <text x="16" y="252" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Note: Exact file footprints vary by quantization recipe and context length; verify in Ollama / LM Studio before pulling.
      </text>
    </svg>
  )
}

function SunoV5FormulaSvg() {
  const slots = [
    { x: 16, n: '1', label: 'GENRE + ERA', ex: 'Neoclassical electro', color: '#10b981' },
    { x: 148, n: '2', label: 'TEMPO / GROOVE', ex: '112 BPM, swung pulse', color: '#06b6d4' },
    { x: 280, n: '3', label: 'INSTRUMENTS', ex: 'Felt piano, solo cello', color: '#22d3ee' },
    { x: 412, n: '4', label: 'VOCAL SPEC', ex: 'Close alto, restrained', color: '#a78bfa' },
    { x: 544, n: '5', label: 'ARC / MOOD', ex: 'Sparse intro -> lift', color: '#f59e0b' },
    { x: 676, n: '6', label: 'PRODUCTION', ex: 'Dry room, tape warmth', color: '#34d399' },
  ]
  return (
    <svg viewBox="0 0 820 220" className="w-full min-w-[640px]" role="img" aria-label="Six-slot Suno v5.5 prompt architecture formula">
      <text x="16" y="28" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Suno v5.5 prompt architecture · Six-slot vector reference
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Replace vibe adjectives with concrete arrangement, tempo, and mic-room constraints
      </text>
      {slots.map((s) => (
        <g key={s.n}>
          <rect x={s.x} y="74" width="122" height="92" rx="12" fill="#111318" stroke={s.color} strokeOpacity="0.55" />
          <text x={s.x + 12} y="96" fill={s.color} fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
            0{s.n} · {s.label}
          </text>
          <text x={s.x + 12} y="128" fill="#f3f4f6" fontFamily="Inter, sans-serif" fontSize="11.5">
            {s.ex}
          </text>
        </g>
      ))}
      <rect x="16" y="180" width="782" height="28" rx="7" fill="#111318" stroke="#272a34" />
      <text x="28" y="198" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        [Intro: felt piano only]  [Verse: intimate vocal + pulse]  [Chorus: cello swell + wide stereo]  [Outro: fade on dry room]
      </text>
    </svg>
  )
}

function JarvisThreeLayersSvg() {
  const layers = [
    { y: 74, tag: 'LAYER 1 · MEMORY', title: 'Durable Repo & Vault Context', items: 'AGENTS.md · CLAUDE.md · Decisions Log · Taste Ledger · Research Index', color: '#10b981' },
    { y: 136, tag: 'LAYER 2 · TOOLS', title: 'MCP & Fail-Closed Permissions', items: 'Git Worktrees · BrowserOS · Context7 · DAM · DataForSEO (Money/Creds Gated)', color: '#06b6d4' },
    { y: 198, tag: 'LAYER 3 · LOOPS', title: 'Skills, Subagents & Verification', items: 'Claude Code · Codex · Antigravity · OpenCode · Cross-Vendor Checker', color: '#f59e0b' },
  ]
  return (
    <svg viewBox="0 0 820 278" className="w-full min-w-[640px]" role="img" aria-label="Multi-harness personal intelligence OS three-layer architecture">
      <text x="16" y="28" fill="#06b6d4" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Personal intelligence OS · Multi-harness stack (2027 edition)
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Keep memory and skills portable in plain files so any frontier harness can execute
      </text>
      {layers.map((l) => (
        <g key={l.tag}>
          <rect x="16" y={l.y} width="788" height="48" rx="12" fill="#111318" stroke={l.color} strokeOpacity="0.6" />
          <text x="34" y={l.y + 20} fill={l.color} fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
            {l.tag}
          </text>
          <text x="34" y={l.y + 38} fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="600">
            {l.title}
          </text>
          <text x="320" y={l.y + 30} fill="#d1d5db" fontFamily="JetBrains Mono, monospace" fontSize="11">
            {l.items}
          </text>
        </g>
      ))}
      <text x="16" y="264" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Rule: Vendor-locked chat memory dies when you switch models. Markdown + Git + MCP survives every model wave.
      </text>
    </svg>
  )
}

function EstateKnowledgeGraphSvg() {
  return (
    <svg viewBox="0 0 820 230" className="w-full min-w-[640px]" role="img" aria-label="Bidirectional research hub, blog, deals, and estate cross-link graph">
      <text x="16" y="28" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6">
        Two-way authority graph · Research hubs, blog, deals, and estate
      </text>
      <rect x="20" y="76" width="175" height="90" rx="12" fill="#111318" stroke="#10b981" strokeOpacity="0.7" />
      <text x="36" y="102" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="10">PILLAR</text>
      <text x="36" y="126" fill="#fff" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="600">/research/hubs/*</text>
      <text x="36" y="148" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">7 topical hubs + Arena</text>

      <rect x="235" y="76" width="175" height="90" rx="12" fill="#111318" stroke="#06b6d4" strokeOpacity="0.7" />
      <text x="251" y="102" fill="#22d3ee" fontFamily="JetBrains Mono, monospace" fontSize="10">AUTHORITY</text>
      <text x="251" y="126" fill="#fff" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="600">/blog (Editorial)</text>
      <text x="251" y="148" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">AI Architect essays</text>

      <rect x="450" y="76" width="165" height="90" rx="12" fill="#111318" stroke="#f59e0b" strokeOpacity="0.7" />
      <text x="466" y="102" fill="#fbbf24" fontFamily="JetBrains Mono, monospace" fontSize="10">COMMERCIAL</text>
      <text x="466" y="126" fill="#fff" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="600">/deals + /go/*</text>
      <text x="466" y="148" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">Buyer guides + disclosures</text>

      <rect x="655" y="76" width="145" height="90" rx="12" fill="#111318" stroke="#a78bfa" strokeOpacity="0.7" />
      <text x="671" y="102" fill="#c4b5fd" fontFamily="JetBrains Mono, monospace" fontSize="10">ESTATE SITES</text>
      <text x="671" y="124" fill="#fff" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="600">starlight · academy</text>
      <text x="671" y="142" fill="#fff" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="600">gencreator · income</text>

      <path d="M195 121 L235 121" stroke="#10b981" strokeWidth="1.6" />
      <path d="M410 121 L450 121" stroke="#06b6d4" strokeWidth="1.6" />
      <path d="M615 121 L655 121" stroke="#f59e0b" strokeWidth="1.6" />
      <text x="16" y="204" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Archived/off-brand URLs stay live (HTTP 200) with noindex, follow so external links never break.
      </text>
    </svg>
  )
}

function EvalHarnessPipelineSvg() {
  const stages = [
    { x: 16, tag: '01 Suite', title: 'Task Cases', sub: 'Versioned fixtures', color: '#06b6d4' },
    { x: 176, tag: '02 Sandbox', title: 'Isolated Run', sub: 'Frozen tools + seed', color: '#10b981' },
    { x: 336, tag: '03 Graders', title: 'State + Judge', sub: 'Exact checks first', color: '#22d3ee' },
    { x: 496, tag: '04 Metrics', title: 'pass@k / pass^k', sub: 'Tail & consistency', color: '#f59e0b' },
    { x: 656, tag: '05 Gate', title: 'Release Lock', sub: 'Block regressions', color: '#a78bfa' },
  ]
  return (
    <svg viewBox="0 0 820 278" className="w-full min-w-[640px]" role="img" aria-label="Five-stage eval-driven agent harness pipeline diagram">
      <defs>
        <marker id="eh-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#6b7280" />
        </marker>
        <marker id="eh-fail" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#ef4444" />
        </marker>
      </defs>
      <text x="16" y="28" fill="#10b981" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.4">
        Eval-driven agent harness · Trajectory grading pipeline (2027)
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Run deterministic state assertions before judge models, then lock regressions across trials
      </text>

      {stages.map((s, idx) => (
        <g key={s.tag}>
          <rect x={s.x} y="80" width="144" height="104" rx="14" fill="#111318" stroke={s.color} strokeOpacity="0.62" />
          <text x={s.x + 14} y="104" fill={s.color} fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">
            {s.tag}
          </text>
          <text x={s.x + 14} y="130" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="600">
            {s.title}
          </text>
          <text x={s.x + 14} y="153" fill="#9ca3af" fontFamily="Inter, sans-serif" fontSize="11">
            {s.sub}
          </text>
          {idx < stages.length - 1 ? (
            <path d={`M${s.x + 144} 132 L${s.x + 160} 132`} stroke="#6b7280" strokeWidth="1.6" markerEnd="url(#eh-arr)" />
          ) : null}
        </g>
      ))}

      <rect x="16" y="200" width="380" height="30" rx="8" fill="#0f1f1a" stroke="#10b981" strokeOpacity="0.45" />
      <text x="30" y="219" fill="#34d399" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Deterministic graders: diffs, DB state, tool budget, schema validity
      </text>

      <rect x="412" y="200" width="392" height="30" rx="8" fill="#1f190e" stroke="#f59e0b" strokeOpacity="0.45" />
      <text x="426" y="219" fill="#fbbf24" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Calibrated judge: cross-vendor rubric pinned to exact prompt hash
      </text>

      <path d="M728 184 L728 242 L88 242 L88 188" stroke="#ef4444" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#eh-fail)" fill="none" />
      <rect x="278" y="232" width="268" height="22" rx="6" fill="#241012" stroke="#ef4444" strokeOpacity="0.5" />
      <text x="412" y="247" textAnchor="middle" fill="#fca5a5" fontFamily="JetBrains Mono, monospace" fontSize="10">
        Production failure -&gt; new permanent fixture case
      </text>
      <text x="16" y="270" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Rule: pass@k tracks capability upside; pass^k tracks repeated reliability before autonomous rollout.
      </text>
    </svg>
  )
}

function ContextBudgetLayersSvg() {
  const layers = [
    { y: 70, tag: 'Layer 1 · Immutable prefix', title: 'System contract & tools', items: 'Ordered schemas · Repo invariants · Cache key pinned', pct: 22, color: '#10b981' },
    { y: 120, tag: 'Layer 2 · Retrieved memory', title: 'Scoped facts & references', items: 'Token-capped chunks · Source checksums · Evict oldest', pct: 18, color: '#06b6d4' },
    { y: 170, tag: 'Layer 3 · Working window', title: 'Active turn & tool outputs', items: 'Truncated stdout · Recent diffs · Output headroom', pct: 32, color: '#22d3ee' },
    { y: 220, tag: 'Layer 4 · Compaction gate', title: 'Invariant verifier', items: 'Surviving constraints · Failing tests · Active paths', pct: 18, color: '#f59e0b' },
    { y: 270, tag: 'Layer 5 · Cache telemetry', title: 'Hit-rate & drift alerts', items: 'Cached vs uncached tokens · Prefix-hash regression', pct: 10, color: '#a78bfa' },
  ]
  return (
    <svg viewBox="0 0 820 348" className="w-full min-w-[640px]" role="img" aria-label="Five-layer context engineering and KV-cache memory budget diagram">
      <text x="16" y="28" fill="#06b6d4" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.4">
        Context engineering · KV-cache and memory budget layers (2027)
      </text>
      <text x="16" y="50" fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600">
        Isolate immutable prefixes from volatile turns so cache hits stay high and compaction stays safe
      </text>

      {layers.map((l) => (
        <g key={l.tag}>
          <rect x="16" y={l.y} width="788" height="42" rx="10" fill="#111318" stroke={l.color} strokeOpacity="0.6" />
          <rect x="16" y={l.y} width={Math.round((l.pct / 100) * 160) + 18} height="42" rx="10" fill={l.color} fillOpacity="0.14" />
          <text x="30" y={l.y + 17} fill={l.color} fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">
            {l.tag}
          </text>
          <text x="30" y={l.y + 34} fill="#ffffff" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="600">
            {l.title}
          </text>
          <text x="320" y={l.y + 26} fill="#d1d5db" fontFamily="JetBrains Mono, monospace" fontSize="11">
            {l.items}
          </text>
          <text x="786" y={l.y + 26} textAnchor="end" fill={l.color} fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">
            {l.pct}%
          </text>
        </g>
      ))}

      <rect x="16" y="320" width="788" height="22" rx="6" fill="#111318" stroke="#272a34" />
      <text x="28" y="335" fill="#9ca3af" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
        Prefix rule: never inject timestamps, random IDs, or dynamic tool ordering ahead of cached system and schema blocks.
      </text>
    </svg>
  )
}

export default ArchitectureDiagram

export default function EstatePipelineDiagram() {
  return (
    <div className="overflow-x-auto border border-[#202020] bg-[#0e0e0e] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#909090]">
          FIG 02 · FRONTIER OPERATING LOOP (HUMAN-GATED)
        </span>
        <span className="font-mono text-[11px] text-[#f34e3f]">
          DOCTRINE 0 · ALL n8n BLUEPRINTS ACTIVE=FALSE BY DEFAULT
        </span>
      </div>

      <svg
        viewBox="0 0 920 176"
        className="w-full min-w-[680px]"
        role="img"
        aria-labelledby="estate-loop-title"
      >
        <title id="estate-loop-title">
          Four-layer Frontier Intelligence pipeline from signal feeds through n8n harvester, 4-gate editorial lint, human approval, to distribution and memory
        </title>
        <defs>
          <marker
            id="pipe-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#606060" />
          </marker>
        </defs>

        {/* Step 1: Signals */}
        <rect x="12" y="28" width="150" height="108" fill="#121214" stroke="#343434" />
        <text x="26" y="54" fill="#909090" fontSize="10" fontFamily="monospace">
          LAYER 01 · MON
        </text>
        <text x="26" y="78" fill="#ededed" fontSize="14" fontWeight="500" fontFamily="sans-serif">
          Signal Harvest
        </text>
        <text x="26" y="100" fill="#a9a9a9" fontSize="11" fontFamily="sans-serif">
          Releases &amp; changelog
        </text>
        <text x="26" y="118" fill="#606060" fontSize="10" fontFamily="monospace">
          n8n #01 (draft-only)
        </text>

        <line x1="162" y1="82" x2="196" y2="82" stroke="#606060" markerEnd="url(#pipe-arrow)" />

        {/* Step 2: Visual Studio */}
        <rect x="200" y="28" width="160" height="108" fill="#121214" stroke="#343434" />
        <text x="214" y="54" fill="#909090" fontSize="10" fontFamily="monospace">
          LAYER 02 · TUE–WED
        </text>
        <text x="214" y="78" fill="#ededed" fontSize="14" fontWeight="500" fontFamily="sans-serif">
          4-Beat Studio
        </text>
        <text x="214" y="100" fill="#a9a9a9" fontSize="11" fontFamily="sans-serif">
          /content-studio MDX
        </text>
        <text x="214" y="118" fill="#606060" fontSize="10" fontFamily="monospace">
          n8n #02 + Tier 1–4 art
        </text>

        <line x1="360" y1="82" x2="394" y2="82" stroke="#606060" markerEnd="url(#pipe-arrow)" />

        {/* Step 3: Anti-Slop Gate */}
        <rect x="398" y="28" width="150" height="108" fill="#121214" stroke="#343434" />
        <text x="412" y="54" fill="#909090" fontSize="10" fontFamily="monospace">
          GATE · THU
        </text>
        <text x="412" y="78" fill="#ededed" fontSize="14" fontWeight="500" fontFamily="sans-serif">
          4-Gate Lint
        </text>
        <text x="412" y="100" fill="#a9a9a9" fontSize="11" fontFamily="sans-serif">
          Anti-slop + schema
        </text>
        <text x="412" y="118" fill="#606060" fontSize="10" fontFamily="monospace">
          n8n #03 (headerAuth)
        </text>

        <line x1="548" y1="82" x2="582" y2="82" stroke="#606060" markerEnd="url(#pipe-arrow)" />

        {/* Step 4: Human Gate */}
        <rect x="586" y="28" width="150" height="108" fill="#141111" stroke="#f34e3f" />
        <text x="600" y="54" fill="#f34e3f" fontSize="10" fontFamily="monospace">
          DOCTRINE 0 · FRI
        </text>
        <text x="600" y="78" fill="#ededed" fontSize="14" fontWeight="500" fontFamily="sans-serif">
          Frank Approval
        </text>
        <text x="600" y="100" fill="#a9a9a9" fontSize="11" fontFamily="sans-serif">
          Review PR &amp; preview
        </text>
        <text x="600" y="118" fill="#f34e3f" fontSize="10" fontFamily="monospace">
          Fail-closed boundary
        </text>

        <line x1="736" y1="82" x2="770" y2="82" stroke="#606060" markerEnd="url(#pipe-arrow)" />

        {/* Step 5: Spokes & Memory */}
        <rect x="774" y="28" width="134" height="108" fill="#121214" stroke="#343434" />
        <text x="788" y="54" fill="#909090" fontSize="10" fontFamily="monospace">
          LAYER 04 · POST
        </text>
        <text x="788" y="78" fill="#ededed" fontSize="14" fontWeight="500" fontFamily="sans-serif">
          6-Spoke Pack
        </text>
        <text x="788" y="100" fill="#a9a9a9" fontSize="11" fontFamily="sans-serif">
          Resend + Drafts
        </text>
        <text x="788" y="118" fill="#606060" fontSize="10" fontFamily="monospace">
          n8n #04 + SIS Vault
        </text>
      </svg>
    </div>
  )
}

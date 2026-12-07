/**
 * Code-rendered architectural schematic for Frontier Intelligence.
 * Follows Tier-2 visual standards: hairline #202020 rules, restrained
 * #f34e3f / #10b981 signal accents, crisp monospace labels, zero AI-slop glow.
 */
export default function FrontierArchitectureDiagram() {
  const stages = [
    {
      num: '01',
      title: 'Primary Signals',
      detail: 'Lab releases, GitHub diffs, live fleet runs',
      tag: 'INPUTS',
    },
    {
      num: '02',
      title: 'The Horizon Cut',
      detail: '3–5 frontier AI shifts + blunt verdict',
      tag: 'FREE · FRI',
    },
    {
      num: '03',
      title: 'The Deep Idea + Drop',
      detail: 'Original system teardown + runnable skill',
      tag: 'ARTIFACT',
    },
    {
      num: '04',
      title: 'Frontier Lab Vault',
      detail: 'Benchmarks, full packs, async teardowns',
      tag: 'PRO · LAB',
    },
  ]

  return (
    <div className="mx-auto mt-14 max-w-5xl border border-[#202020] bg-[#0e0e0e]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] px-5 py-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#909090]">
          Architecture · Weekly Intelligence & Artifact Loop
        </span>
        <span className="font-mono text-[11px] text-[#f34e3f]">
          FR-01 → FR-04
        </span>
      </div>

      {/* Desktop SVG schematic */}
      <div className="hidden md:block px-5 py-6">
        <svg
          viewBox="0 0 960 150"
          className="w-full h-auto"
          role="img"
          aria-label="Frontier Intelligence four-stage weekly loop from primary lab signals to runnable drops and the Frontier Lab Vault"
        >
          {/* Subtle architectural grid lines */}
          <line x1="0" y1="75" x2="960" y2="75" stroke="#181818" strokeWidth="1" />
          {[120, 360, 600, 840].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="150" stroke="#161616" strokeWidth="1" />
          ))}

          {/* Connecting hairline arrows */}
          {[218, 458, 698].map((x) => (
            <g key={x}>
              <line x1={x} y1="75" x2={x + 24} y2="75" stroke="#343434" strokeWidth="1.25" />
              <polyline
                points={`${x + 19},70 ${x + 25},75 ${x + 19},80`}
                fill="none"
                stroke="#f34e3f"
                strokeWidth="1.25"
              />
            </g>
          ))}

          {stages.map((s, idx) => {
            const x = 12 + idx * 240
            const isLast = idx === stages.length - 1
            return (
              <g key={s.num}>
                <rect
                  x={x}
                  y="16"
                  width="206"
                  height="118"
                  rx="4"
                  fill="#090909"
                  stroke={isLast ? '#343434' : '#202020'}
                  strokeWidth="1"
                />
                <text
                  x={x + 16}
                  y="40"
                  fill={isLast ? '#f34e3f' : '#909090'}
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  letterSpacing="1.5"
                >
                  {s.num} · {s.tag}
                </text>
                <text
                  x={x + 16}
                  y="68"
                  fill="#ededed"
                  fontSize="15"
                  fontWeight="500"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {s.title}
                </text>
                <text
                  x={x + 16}
                  y="94"
                  fill="#909090"
                  fontSize="11.5"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {s.detail.length > 31 ? `${s.detail.slice(0, 30)}…` : s.detail}
                </text>
                <line
                  x1={x + 16}
                  y1="112"
                  x2={x + 190}
                  y2="112"
                  stroke="#1c1c1c"
                  strokeWidth="1"
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Mobile clean hairline list */}
      <div className="divide-y divide-[#202020] md:hidden">
        {stages.map((s, idx) => (
          <div key={s.num} className="px-5 py-4 text-left">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className={idx === stages.length - 1 ? 'text-[#f34e3f]' : 'text-[#909090]'}>
                {s.num} · {s.tag}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-[#ededed]">{s.title}</p>
            <p className="mt-1 text-xs text-[#909090]">{s.detail}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

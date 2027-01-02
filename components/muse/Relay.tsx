/**
 * The one scene on /muse: a job leaves you, is worked on, comes back with proof,
 * and waits for your yes. Pure CSS and SVG, so it renders on the server and the
 * finished state is what reduced-motion readers see.
 */
const STOPS = [
  { who: 'You', does: 'name the job' },
  { who: 'Muse', does: 'runs the errand' },
  { who: 'Claude', does: 'builds it' },
  { who: 'You', does: 'accept it' },
] as const

const CSS = `
@keyframes relay-travel {
  0%, 12% { offset-distance: 0%; }
  28%, 40% { offset-distance: 33.3%; }
  56%, 68% { offset-distance: 66.6%; }
  84%, 100% { offset-distance: 100%; }
}
@keyframes relay-lit { 0%, 100% { opacity: .35 } 8%, 22% { opacity: 1 } 36% { opacity: .35 } }
.relay-slip { offset-path: path('M 90 250 C 250 40, 380 40, 450 170 S 690 330, 810 130'); offset-rotate: 0deg; offset-distance: 100%; }
@media (prefers-reduced-motion: no-preference) {
  .relay-slip { animation: relay-travel 11s cubic-bezier(.65,0,.35,1) infinite; }
  .relay-halo { animation: relay-lit 11s ease-in-out infinite; }
}
`

const POINTS = [
  [90, 250],
  [316, 79],
  [584, 259],
  [810, 130],
] as const

export function Relay() {
  return (
    <figure className="w-full">
      <style>{CSS}</style>
      <svg
        viewBox="0 0 900 340"
        role="img"
        aria-label="A job travels from you to Muse, then to Claude, and comes back to you to accept."
        className="hidden w-full sm:block"
      >
        <defs>
          <linearGradient id="relay-line" x1="0" x2="1">
            <stop offset="0" stopColor="#06b6d4" />
            <stop offset="1" stopColor="#10b981" />
          </linearGradient>
          <radialGradient id="relay-glow">
            <stop offset="0" stopColor="#10b981" stopOpacity=".55" />
            <stop offset="1" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M 90 250 C 250 40, 380 40, 450 170 S 690 330, 810 130" fill="none" stroke="url(#relay-line)" strokeWidth="2" />
        {POINTS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="56" fill="url(#relay-glow)" className="relay-halo" style={{ animationDelay: `${i * 3.1}s` }} opacity=".35" />
            <circle cx={x} cy={y} r="9" fill="#0a0a0b" stroke="#6ee7b7" strokeWidth="2" />
            <text x={x} y={y + 40} textAnchor="middle" fill="#fff" fontSize="20" fontWeight="600">{STOPS[i].who}</text>
            <text x={x} y={y + 62} textAnchor="middle" fill="#ffffffb3" fontSize="15">{STOPS[i].does}</text>
          </g>
        ))}
        <g className="relay-slip" aria-hidden>
          <rect x="-34" y="-46" width="68" height="34" rx="10" fill="#f3efe6" />
          <rect x="-23" y="-36" width="34" height="4" rx="2" fill="#171915" opacity=".75" />
          <rect x="-23" y="-27" width="24" height="4" rx="2" fill="#171915" opacity=".4" />
          <circle cx="21" cy="-29" r="7" fill="#047857" />
          <path d="M 18 -29 l 2.2 2.4 l 4 -4.6" fill="none" stroke="#fff" strokeWidth="1.8" />
        </g>
      </svg>
      <ol className="relative ml-2 border-l border-emerald-400/50 sm:hidden">
        {STOPS.map((stop, i) => (
          <li key={i} className="relative py-3 pl-6">
            <span aria-hidden className="absolute -left-[7px] top-[1.35rem] h-3 w-3 rounded-full border-2 border-emerald-300 bg-void" />
            <span className="font-display text-lg font-semibold text-white">{stop.who}</span>{' '}
            <span className="text-white/70">{stop.does}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

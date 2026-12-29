/**
 * Colours and type used by the resource pages and by the graphics compiler.
 *
 * The first block repeats values owned by tailwind.config.js, because the compiler and the
 * Cloudflare build run without Tailwind. scripts/tests/resource-studio.test.mjs fails if they
 * drift apart. The second block is text and line colours chosen for contrast on those surfaces.
 */
export const tokens = {
  void: '#0a0a0b',
  space: '#111113',
  elevated: '#1a1a1f',
  subtle: '#252530',
  accent: '#34d399',
  accentStrong: '#10b981',
  warn: '#fcd34d',

  text: '#f4f4f5',
  textSoft: '#c9c9d1',
  textQuiet: '#a1a1ad',
  line: '#2a2a32',
  lineStrong: '#74747f',
  onAccent: '#04130d',
} as const

export type TokenName = keyof typeof tokens

export const tailwindSource: Partial<Record<TokenName, string>> = {
  void: 'void',
  space: 'space',
  elevated: 'elevated',
  subtle: 'subtle',
  accent: 'tech.light',
  accentStrong: 'tech.primary',
  warn: 'soul.light',
}

export const fonts = {
  display: "Poppins, 'Segoe UI', system-ui, sans-serif",
  body: "'Inter Variable', Inter, 'Segoe UI', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
} as const

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

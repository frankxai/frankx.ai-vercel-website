import localFont from 'next/font/local'

/**
 * Self-hosted typography (#1140). Every face comes from a pinned @fontsource
 * package (the same Google Fonts binaries, OFL-1.1, versions locked in
 * pnpm-lock.yaml), so `next build` never calls fonts.googleapis.com.
 * Families, styles, subsets and CSS variable names match the former
 * next/font/google calls one for one. Variable fonts declare their whole
 * weight axis (Google serves the same variable file for every listed weight).
 * Fallback metrics adjust Arial for sans/mono and Times New Roman for serif,
 * the fallback families next/font/google picked for these categories.
 * next/font/local needs literal options, hence the repeated paths.
 */

// ── Root layout (app/layout.tsx) ────────────────────────────────────────────
export const inter = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const poppins = localFont({
  src: [
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-poppins',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const playfair = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', weight: '400 900', style: 'normal' },
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const jetbrains = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', weight: '100 800', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

// Editorial serif register: Playfair, standing in for Source Serif 4.
export const sourceSerif = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', weight: '400 900', style: 'normal' },
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--font-serif-editorial',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

// ── /books and /golden-age ──────────────────────────────────────────────────
export const playfairBooks = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', weight: '400 900', style: 'normal' },
  ],
  variable: '--font-playfair',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

// ── /valentines-day, /de/valentines-day, /year-of-the-fire-horse ───────────
export const cormorant = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2', weight: '300 700', style: 'normal' },
    { path: '../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const loraBody = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2', weight: '400 700', style: 'normal' },
    { path: '../node_modules/@fontsource-variable/lora/files/lora-latin-wght-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-body-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const dancingScript = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/dancing-script/files/dancing-script-latin-wght-normal.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-cursive',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

// ── /hoffnung (latin + latin-ext) ───────────────────────────────────────────
// next/font/local applies one unicode-range per call, so each subset is its
// own face set; the layout chains them into --font-garamond / --font-lora.
export const garamondLatin = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2', weight: '400 800', style: 'normal' },
  ],
  variable: '--font-garamond-latin',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' }],
})

export const garamondLatinExt = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/eb-garamond/files/eb-garamond-latin-ext-wght-normal.woff2', weight: '400 800', style: 'normal' },
  ],
  variable: '--font-garamond-latin-ext',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF' }],
})

export const loraLatin = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-lora-latin',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' }],
})

export const loraLatinExt = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/lora/files/lora-latin-ext-wght-normal.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-lora-latin-ext',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF' }],
})

// ── /vibe ───────────────────────────────────────────────────────────────────
export const dmSerif = localFont({
  src: [
    { path: '../node_modules/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--font-dm-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const outfit = localFont({
  src: [
    { path: '../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--font-outfit',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

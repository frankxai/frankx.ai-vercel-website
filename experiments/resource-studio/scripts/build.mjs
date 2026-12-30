/** Prerenders every page to complete HTML, then bundles the script that makes the tools live. */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

import { FONT_FILES, HERE, IMAGES, ROOT, sha } from './shared.mjs'

const DIST = resolve(HERE, 'dist')
const ASSETS = resolve(DIST, 'assets')
const TEMP = resolve(HERE, '.wrangler/build')
rmSync(DIST, { recursive: true, force: true })
mkdirSync(ASSETS, { recursive: true })
mkdirSync(TEMP, { recursive: true })

const shared = { bundle: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning' }
const ssr = resolve(TEMP, 'ssr.mjs')
await build({
  ...shared,
  stdin: {
    resolveDir: ROOT,
    loader: 'tsx',
    contents: `
      import { renderToString } from 'react-dom/server'
      import { Studio } from './components/resource-studio/Studio.tsx'
      export { WORKBOOKS } from './lib/resource-studio/offers.ts'
      export { PAGES, headFor } from './lib/resource-studio/routes.ts'
      export { tokens, themeVars } from './lib/resource-studio/tokens.ts'
      import { EXPERIMENT_HOST } from './components/resource-studio/parts.tsx'
      export const render = (page) => renderToString(<Studio {...EXPERIMENT_HOST} page={page} />)
    `,
  },
  platform: 'node',
  format: 'esm',
  outfile: ssr,
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
})
const { WORKBOOKS, PAGES, headFor, tokens, themeVars, render } = await import(pathToFileURL(ssr).href)

const client = await build({ ...shared, entryPoints: [resolve(HERE, 'client.tsx')], minify: true, format: 'esm', target: 'es2022', write: false })
const put = (name, ext, data) => {
  const file = `${name}.${sha(data).slice(0, 10)}.${ext}`
  writeFileSync(resolve(ASSETS, file), data)
  return `/assets/${file}`
}
const script = put('studio', 'js', client.outputFiles[0].contents)

const fontUrls = FONT_FILES.map((f) => ({ ...f, url: put(basename(f.file, '.woff2'), 'woff2', readFileSync(resolve(HERE, f.file))) }))
const theme = [
  ...fontUrls.map((f) => `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url(${f.url}) format('woff2')}`),
  `html,body{margin:0;background:${tokens.void}}`,
  `.rs-shell{${Object.entries(themeVars()).map(([k, v]) => `${k}:${v}`).join(';')}}`,
].join('\n')
const css = await build({
  stdin: { contents: `${theme}\n${readFileSync(resolve(ROOT, 'components/resource-studio/studio.css'), 'utf8')}`, loader: 'css' },
  minify: true,
  write: false,
})
const style = put('studio', 'css', css.outputFiles[0].contents)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${tokens.space}"/><path d="M7 11h7c6 0 5 10 11 10" stroke="${tokens.accent}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`)}`
for (const page of PAGES) {
  const head = headFor(page.id, 'experiment')
  const image = ['commitment-check', 'where-to-run'].includes(page.id) ? page.id : 'commitment-check'
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)} | FrankX</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${head.robots}">
<meta name="theme-color" content="${tokens.space}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="/images/resource-studio/${image}-social.png">
<link rel="icon" href="${icon}">
${fontUrls.slice(0, 2).map((f) => `<link rel="preload" href="${f.url}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${style}">
<script type="module" src="${script}"></script>
</head>
<body><div id="root" data-page="${page.id}">${render(page.id)}</div></body>
</html>
`
  writeFileSync(resolve(DIST, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`), html)
}

writeFileSync(resolve(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
writeFileSync(
  resolve(DIST, '404.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | FrankX</title><link rel="stylesheet" href="${style}"></head><body><div class="rs-shell"><main class="rs rs-main" style="margin:0"><h1>This page does not exist</h1><p class="rs-deck">The address may have changed. <a class="rs-text-link" href="/">See all resources</a></p></main></div></body></html>`,
)
const images = resolve(DIST, 'images/resource-studio')
mkdirSync(images, { recursive: true })
for (const f of [...Object.keys(JSON.parse(readFileSync(resolve(IMAGES, 'manifest.json'), 'utf8')).graphics), 'frank-workshop-2025.webp', 'frank-byline-2025.webp']) copyFileSync(resolve(IMAGES, f), resolve(images, f))

const books = resolve(DIST, 'downloads/advisory')
mkdirSync(books, { recursive: true })
for (const { file } of Object.values(WORKBOOKS)) copyFileSync(resolve(ROOT, `public${file}`), resolve(books, basename(file)))

console.log(`${PAGES.length} pages, script ${(client.outputFiles[0].contents.length / 1024).toFixed(0)} KB, styles ${(css.outputFiles[0].contents.length / 1024).toFixed(0)} KB`)

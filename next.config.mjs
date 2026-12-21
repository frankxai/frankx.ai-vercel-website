import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { readFileSync, existsSync } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

/**
 * Load curated path aliases for permanent redirects (HTTP 308).
 * Source: data/redirect-aliases.json (operator-curated; agent proposals require approval).
 * Format: { aliases: { from: to, ... } } — see file for schema doc.
 * Failing safely to {} means a bad file never breaks the build.
 */
function loadRedirectAliases() {
  try {
    const aliasPath = join(__dirname, 'data', 'redirect-aliases.json')
    if (!existsSync(aliasPath)) return []
    const raw = JSON.parse(readFileSync(aliasPath, 'utf8'))
    const aliases = raw.aliases && typeof raw.aliases === 'object' ? raw.aliases : {}
    return Object.entries(aliases).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }))
  } catch (err) {
    console.warn('[next.config] failed to load redirect-aliases.json:', err.message)
    return []
  }
}

const REDIRECT_ALIASES = loadRedirectAliases()

const GAME_TAILWIND_BROWSER_SCRIPT = 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4'

// Origin of the docs-platform deployment whose build assets the /docs proxy
// route references (see app/docs/[[...slug]]/route.ts).
const DOCS_ASSET_ORIGIN = 'https://docs-platform-nine.vercel.app'

// Datadog RUM (lib/datadog-rum-config.ts). The CSP admits Datadog only when RUM is configured,
// so an unconfigured deploy keeps today's policy byte for byte.
const DATADOG_RUM_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_DD_RUM_APPLICATION_ID?.trim() &&
    process.env.NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN?.trim(),
)
const DATADOG_RUM_SCRIPT_SOURCES = DATADOG_RUM_ENABLED ? ['https://www.datadoghq-browser-agent.com'] : []
const DATADOG_RUM_CONNECT_SOURCES = DATADOG_RUM_ENABLED
  ? ['https://browser-intake-datadoghq.eu', 'https://*.browser-intake-datadoghq.eu']
  : []

function siteContentSecurityPolicy(
  frameAncestors,
  additionalScriptSources = [],
  additionalStyleSources = [],
  additionalFontSources = [],
) {
  const scriptSourceSuffix = [...additionalScriptSources, ...DATADOG_RUM_SCRIPT_SOURCES]
    .map((source) => ` ${source}`)
    .join('')
  const connectSourceSuffix = DATADOG_RUM_CONNECT_SOURCES.map((source) => ` ${source}`).join('')
  const styleSourceSuffix =
    additionalStyleSources.length > 0 ? ` ${additionalStyleSources.join(' ')}` : ''
  const fontSourceSuffix =
    additionalFontSources.length > 0 ? ` ${additionalFontSources.join(' ')}` : ''

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://va.vercel-scripts.com https://assets.lemonsqueezy.com https://static.cloudflareinsights.com${scriptSourceSuffix}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com${styleSourceSuffix}`,
    `font-src 'self' https://fonts.gstatic.com data:${fontSourceSuffix}`,
    "img-src 'self' data: blob: https: http:",
    "media-src 'self' https:",
    "frame-src 'self' https://suno.com https://*.suno.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://iframe.videodelivery.net https://open.spotify.com https://embeds.beehiiv.com https://vercel.live https://*.lemonsqueezy.com https://vusercontent.net https://*.vusercontent.net",
    `connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com https://*.vercel.app https://tonejs.github.io https://cloudflareinsights.com${connectSourceSuffix}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
  ].join('; ')
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  outputFileTracingIncludes: {
    '/downloads/joei-story-studio.zip': ['./public/images/friends/joei/*'],
  },
  typescript: {
    // Type-check on every Vercel build. `npm run merge:gate` enforces tsc locally
    // and in CI; this guarantees the same gate fires at deploy time. Flipped to
    // false on 2026-05-07 after the overnight excellence audit cleared the TS
    // baseline (was silently shipping ~17 errors per AUDIT_STRATEGY.md).
    // To temporarily bypass in an emergency: set ignoreBuildErrors: true and
    // file an issue documenting the regression that justifies the bypass.
    ignoreBuildErrors: false,
  },
  images: {
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/**', search: '?**' },
    ],
    // Enable modern image formats for better compression
    formats: ['image/avif', 'image/webp'],
    // Optimize device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Cache optimized images for 1 year
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vbmwpibfe0yzx3fd.public.blob.vercel-storage.com',
        pathname: '/images/library/**',
      },
      {
        // Suno cover art for the 800+ track catalog on /music.
        //
        // These are configured even though Suno currently blocks hotlinking:
        // sampling 10 distinct catalog covers through the image optimizer
        // returned 403 from their CDN for all 10, and
        // data/homepage-featured-release.ts records the same discovery.
        //
        // Configuring them is still required, because next/image *throws at
        // render* for an unconfigured host — the page 500s in development and
        // emits URLs the optimizer answers with 400 in production, before any
        // error handler can run. With the host allowed, a dead cover instead
        // fails at load time, where components/music/MusicCoverImage.tsx
        // catches it and shows the placeholder. If Suno restores hotlinking,
        // the covers return with no further change.
        //
        // The durable fix is re-hosting the art in-repo, as that featured
        // release did.
        protocol: 'https',
        hostname: 'cdn2.suno.ai',
      },
      {
        // Older CDN variant: 6 imageUrl entries in data/music/suno-catalog.json
        // and 61 coverUrl entries in data/music-asset-registry.json.
        protocol: 'https',
        hostname: 'cdn1.suno.ai',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'a.storyblok.com',
      },
      {
        protocol: 'https',
        hostname: 'pub-c6eda2cf920d4e4ea9c6a38fb9dfe0d3.r2.dev',
      },
    ],

  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: '/images/:path*',
          destination: 'https://pub-c6eda2cf920d4e4ea9c6a38fb9dfe0d3.r2.dev/images/:path*',
        },
      ],
    }
  },
  async redirects() {
    return [
      // Static game builds live outside /games so the App Router owns both
      // /games and /games/:slug. Vercel cleanUrls canonicalizes .html and
      // index.html requests before these rules, so effective aliases and
      // destinations stay extensionless and converge without redirect loops.
      // Founder entry points. /about is the URL Google ranks for "frank riemer"
      // (Search Console, Aug-Nov 2026) and the author URL in site config, so
      // /founder and /founders consolidate there instead of 404ing.
      {
        source: '/founder',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/founders',
        destination: '/about',
        permanent: true,
      },
      // Editorial aliases converge on the magazine front page.
      {
        source: '/editorial',
        destination: '/magazine',
        permanent: true,
      },
      // Singular alias for the agent playbooks hub.
      {
        source: '/playbook',
        destination: '/playbooks',
        permanent: true,
      },
      {
        source: '/games/hub',
        destination: '/game-embeds/legacy-hub',
        permanent: true,
      },
      {
        source: '/games/games/:path*',
        destination: '/game-embeds/:path*',
        permanent: true,
      },
      // Curated path aliases — loaded from data/redirect-aliases.json.
      // Includes /ikigai → /workshops/ikigai-branding and the rest of the
      // legacy URL recovery set. Operator + agent additions land here on approval.
      ...REDIRECT_ALIASES,
      // Arcanea domain canonicalization
      {
        source: '/arcanea',
        destination: 'https://arcanea.ai',
        permanent: true,
      },
      {
        source: '/arcanea/:path*',
        destination: 'https://arcanea.ai/:path*',
        permanent: true,
      },
      // Creator Lab routes → /acos. The "Creator Lab OS" page sold a 30-day
      // guided cohort that has never run, at $297/$997/Custom, and its tier
      // CTAs pointed back at /creator-lab and /creator-lab-starter — which
      // redirected to that same page. Purchase intent went in a circle and
      // never reached anything buyable. /acos is the real, shippable product.
      // permanent: false so an honest rebuild of the page can reclaim the URL.
      {
        source: '/creator-lab',
        destination: '/acos',
        permanent: false,
      },
      {
        source: '/creator-lab-starter',
        destination: '/acos',
        permanent: false,
      },
      // Exact path only: /products/agentic-creator-os/docs/* is real ACOS
      // documentation and stays reachable.
      {
        source: '/products/agentic-creator-os',
        destination: '/acos',
        permanent: false,
      },
      // Research Hub content relocation redirects
      {
        source: '/research/visionaries',
        destination: '/visionaries',
        permanent: true,
      },
      {
        source: '/research/visionariers',
        destination: '/visionaries',
        permanent: true,
      },
      {
        source: '/arena',
        destination: '/research/model-arena',
        permanent: true,
      },
      // P0 fix 2026-08-27: /research/agent-benchmarks was deleted (404) but still
      // drew ~5 visitors/week with dangling internal links. Redirect to the live
      // model-arena hub, which is the semantic successor (head-to-head LLM evals).
      {
        source: '/research/agent-benchmarks',
        destination: '/research/model-arena',
        permanent: true,
      },

      {
        source: '/research/ai-evolution',
        destination: '/ai-evolution',
        permanent: true,
      },
      {
        source: '/research/visual-intelligence',
        destination: '/tools/visual-intelligence',
        permanent: true,
      },
      // Blog post legacy redirects
      {
        source: '/blog/big-props-to-the-builders-of-this-era',
        destination: '/blog/props-to-the-builders-of-this-era',
        permanent: true,
      },
      {
        source: '/blog/01-ai-doesnt-have-to-be-soulless',
        destination: '/blog/ai-doesnt-have-to-be-soulless',
        permanent: true,
      },
      {
        source: '/blog/02-the-soul-frequency-framework',
        destination: '/blog/soul-frequency-framework',
        permanent: true,
      },
      {
        source: '/blog/03-ai-guide-for-families-and-professionals',
        destination: '/blog/ai-guide-for-families-and-professionals',
        permanent: true,
      },
      {
        source: '/blog/04-conscious-ai-for-entrepreneurs',
        destination: '/blog/conscious-ai-for-entrepreneurs',
        permanent: true,
      },
      {
        source: '/blog/05-music-as-consciousness-technology',
        destination: '/blog/music-as-consciousness-technology',
        permanent: true,
      },
      {
        source: '/blog/06-intelligence-revolution-2025',
        destination: '/blog/intelligence-revolution-2025',
        permanent: true,
      },
      {
        source: '/blog/07-agentic-creator-os',
        destination: '/blog/agentic-creator-os',
        permanent: true,
      },
      {
        source: '/blog/08-golden-age-of-intelligence',
        destination: '/blog/golden-age-of-intelligence',
        permanent: true,
      },
      {
        source: '/blog/09-reader-first-golden-age',
        destination: '/blog/reader-first-golden-age',
        permanent: true,
      },
      {
        source: '/blog/10-agentic-ai-roadmap-2025',
        destination: '/blog/agentic-ai-roadmap-2025',
        permanent: true,
      },
      // Course redirects
      {
        source: '/courses/ai-ethics-governance',
        destination: '/courses/conscious-ai-foundations',
        permanent: false,
      },
      {
        source: '/courses/family-ai-education',
        destination: '/courses/conscious-ai-foundations',
        permanent: false,
      },
      {
        source: '/courses/agent-architecture-deep-dive',
        destination: '/courses/agent-architecture-systems',
        permanent: false,
      },
      {
        source: '/courses/prompt-engineering-mastery',
        destination: '/courses/agent-architecture-systems',
        permanent: false,
      },
      {
        source: '/courses/ai-business-strategy',
        destination: '/courses/creator-business-systems',
        permanent: false,
      },
      {
        source: '/courses/ai-fundamentals',
        destination: '/courses/conscious-ai-foundations',
        permanent: false,
      },
      {
        source: '/courses/advanced-prompt-engineering',
        destination: '/courses/agent-architecture-systems',
        permanent: false,
      },
      {
        source: '/courses/creative-energy',
        destination: '/courses/conscious-ai-foundations',
        permanent: false,
      },
      {
        source: '/courses/ai-mastery',
        destination: '/courses/agent-architecture-systems',
        permanent: false,
      },
      {
        source: '/courses/suno-mastery',
        destination: '/courses/creator-business-systems',
        permanent: false,
      },
      {
        source: '/courses/creator-business',
        destination: '/courses/creator-business-systems',
        permanent: false,
      },
      {
        source: '/courses/purpose-driven',
        destination: '/courses/conscious-ai-foundations',
        permanent: false,
      },
      // AI Architecture Hub redirects - consolidate all variants to single hub
      {
        source: '/prototypes',
        destination: '/ai-architecture/blueprints',
        permanent: true,
      },
      {
        source: '/ai-architectures',
        destination: '/ai-architecture',
        permanent: true,
      },
      // /ai-architect used to permanently redirect (HTTP 308) to
      // /ai-architecture. It is now its own page:
      // the review as something you run, where /ai-architecture is the reference
      // you read. The child redirect stays, minus the two paths that are real
      // pages of their own.
      {
        source: '/ai-architect/:path((?!ai-coe-hub).*)',
        destination: '/ai-architecture/:path',
        permanent: true,
      },
      // Product page redirects to main pages
      {
        source: '/products/soulbook',
        destination: '/soulbook',
        permanent: true,
      },
      // Gallery consolidation
      {
        source: '/ai-art',
        destination: '/gallery',
        permanent: true,
      },
      // Shop redirects
      {
        source: '/store',
        destination: '/shop',
        permanent: true,
      },
      {
        source: '/marketplace',
        destination: '/shop',
        permanent: true,
      },
      {
        source: '/offers',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/cards',
        destination: '/collectibles/trading-cards',
        permanent: true,
      },
      // Tallinn proposal retirement into canonical field record
      {
        source: '/experiences/tallinn-2026',
        destination: '/mvu',
        permanent: true,
      },
      {
        source: '/experiences/tallinn-2026/:path*',
        destination: '/mvu',
        permanent: true,
      },
      {
        source: '/experiences/mvu-tallinn-2026',
        destination: '/mvu',
        permanent: true,
      },
      {
        source: '/experiences/mindvalley-university-tallinn-2026',
        destination: '/mvu',
        permanent: true,
      },
    ]
  },
  outputFileTracingRoot: __dirname,
  // Belt-and-suspenders alongside .vercelignore: shrink serverless function bundles
  // by ensuring large static-asset trees never get traced into function code.
  // Phase 1.3 of VERCEL-COST-MASSIVE-ACTION (2026-05-05).
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@swc/core-*',
      'node_modules/@esbuild/*',
      'node_modules/sharp/build/**',
      '.next/cache/**',
      '.git/**',
      'docs/**',
      'research/**',
      'tests/**',
      '_archive/**',
      '_inbox/**',
      'archived/**',
      'v1-enterprise-backup/**',
      'public/images/**',
      'public/videos/**',
    ],
  },
  // Packages with CommonJS/ESM mixed exports that fail Turbopack bundling.
  // Listed here so Next.js requires them at runtime from node_modules instead.
  //
  // History:
  // - resend / @react-email/* / htmlparser2 / entities → 2026-05 (initial)
  // - isomorphic-dompurify / dompurify / marked → 2026-05-27
  //   Root cause: /workshops/ikigai-branding (PromptCard) and /books/*/chapter-*
  //   (BookReader) both render runtime markdown via marked → DOMPurify in
  //   client components. Turbopack tried to bundle these into the server
  //   bundle anyway and failed at runtime with "Failed to load external".
  //   Sister bug to the @react-email/htmlparser2/entities fix. Same pattern.
  serverExternalPackages: [
    'resend',
    '@react-email/render',
    '@react-email/components',
    'htmlparser2',
    'entities',
    'isomorphic-dompurify',
    'dompurify',
    'marked',
    // jsdom is the transitive load that actually fails — isomorphic-dompurify
    // does `require("jsdom")` on the server path. Without it externalized,
    // Turbopack tries to bundle jsdom (which has native deps) and fails at
    // runtime with "Failed to load external [module]".
    'jsdom',
  ],
  async headers() {
    return [
      {
        source: '/images/studio-editions/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/books/:slug.pdf',
        has: [{ type: 'query', key: 'download', value: '1' }],
        headers: [{ key: 'Content-Disposition', value: 'attachment' }],
      },
      {
        // Strict site-wide CSP — excludes /palace, which needs a WebGL-friendly
        // policy (see the dedicated block below).
        source: '/((?!palace).*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: siteContentSecurityPolicy("'none'"),
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      {
        // Relocated game documents are embedded by the same-origin player at
        // /games/:slug. This rule follows the site-wide rule so these headers
        // override it without weakening framing or script policy elsewhere.
        source: '/game-embeds/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: siteContentSecurityPolicy("'self'", [GAME_TAILWIND_BROWSER_SCRIPT]),
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
      {
        // The /docs route proxies the docs-platform deployment: its scripts,
        // styles and fonts are served from that origin (asset paths rewritten
        // to absolute URLs by app/docs/[[...slug]]/route.ts), so the docs
        // origin is added to the source lists here. Deliberately placed after
        // the site-wide rule — when two rules set the same header, the last
        // one wins (Next.js documented merge order).
        source: '/docs/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: siteContentSecurityPolicy(
              "'none'",
              [DOCS_ASSET_ORIGIN],
              [DOCS_ASSET_ORIGIN],
              [DOCS_ASSET_ORIGIN],
            ),
          },
        ],
      },
      {
        source: '/books/family/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        source: '/books/david-and-the-song-inside-his-name.pdf',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        source: '/books/david-und-das-lied-in-seinem-namen.pdf',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
        ],
      },
      {
        // The Three.js memory palace requires a WebGL-specific policy.
        source: '/palace/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:",
              "worker-src 'self' blob:",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob:",
              "connect-src 'self' blob: data: https://fonts.googleapis.com https://fonts.gstatic.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
            ].join('; '),
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ]
  },
}

export default nextConfig

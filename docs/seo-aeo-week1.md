# Week-1 SEO and AEO notes

Verified against the live site and this repository on 2027-01-02.

## Confirmed

- `https://frankx.ai` redirects to `https://www.frankx.ai/` with HTTP 307. The response `server` is Vercel. `vercel.json` and `next.config.mjs` do not set that host redirect.
- Article JSON-LD used the frontmatter author string. Across 312 posts the values were FrankX (241), Frank (42), and Frank Riemer (29). The Person `@id` on `/frank-riemer` was not referenced.
- Homepage title was `FrankX · Music, books and imagined worlds by Frank Riemer`. Homepage H1 was `Build a world you can hear.`
- Homepage emitted Person, Organization, and WebSite JSON-LD in addition to the sitewide `@graph` in `OrganizationJsonLd`.

## Already in place

- `app/sitemap.ts` generates the sitemap from content.
- `app/robots.ts` allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended, and OAI-SearchBot.
- `/llms.txt` and `/llms-full.txt` are generated from content registries.

## Apex redirect

If a request for host `frankx.ai` reaches the Next.js app, `proxy.ts` now answers 308 to `www.frankx.ai`. The current live 307 is issued by Vercel before the app. Change it in the Vercel project: Settings, Domains, `frankx.ai`, redirect to `www.frankx.ai`, permanent (308). Do not change DNS in this step.

## Homepage

Homepage title, H1, and schema live on a protected surface. Those edits are kept out of the pipeline pull request.

# AI article kit

Two parts you can use separately:

1. **Explore with AI**: a block under an article with one button per assistant. Each button opens a menu of four questions. Each question is a plain link that opens the assistant with a visible prompt containing the article title and canonical URL.
2. **Structured-data helpers**: Article, BreadcrumbList and FAQPage JSON-LD.

There are no server calls, API keys, tracking, or dependencies. The React version needs React; nothing else needs anything.

This kit makes no claim about search or AI ranking. The links are a convenience for readers.

**Licence: not chosen yet.** The owner has to pick one before this folder is given to anyone else.

## Install in React or Next.js

Copy the folder into your components directory. TypeScript projects need `allowJs: true`.

```tsx
import { ExploreWithAI } from './ai-article-kit/ExploreWithAI'

<ExploreWithAI
  title={post.title}
  url={post.canonicalUrl}
  siteName="Example"
  theme="auto"
/>
```

The links are in the server HTML, so they work before hydration and without JavaScript. Invalid settings (a relative URL, an empty title, an unknown assistant) throw, so a static build fails instead of publishing a broken link.

## Install on any other blog (script tag)

Copy these four files into one folder on your own site: `explore-with-ai.js`, `core.js`, `behavior.js`, `styles.js`. Then add this to the article template:

```html
<script type="module" src="/ai-article-kit/explore-with-ai.js"></script>
<explore-with-ai site-name="Example"></explore-with-ai>
```

Without other attributes it reads the title from `og:title` (then the first `h1`) and the URL from `<link rel="canonical">` (then the address without its query string). Use it once per article page, not in a post list, or set `article-title` and `url` on each one.

This version needs JavaScript. If a setting is invalid it renders nothing and logs the reason to the console. If the files sit on another domain, that server must send CORS headers. A strict Content-Security-Policy must allow the script's origin and inline styles.

| Attribute | Meaning |
| --- | --- |
| `article-title`, `url` | Override the detected title and canonical URL |
| `site-name` | Adds a `Site:` line to the prompt |
| `assistants` | Comma-separated ids, for example `claude,chatgpt` |
| `theme` | `auto` (default), `light` or `dark` |
| `heading-level` | `2` (default), `3` or `4` |
| `favorites-site` | Your site URL; adds the Google favorites link |

For prompts, labels and custom assistants, put JSON inside the element. It accepts every option in `ExploreOptions`; an attribute wins over the same option in JSON.

```html
<explore-with-ai site-name="Ejemplo">
  <script type="application/json">
    {
      "labels": { "heading": "Explorar con IA" },
      "prompts": [
        { "label": "Ideas clave", "template": "Resume este artículo.\n\nTítulo: {title}\nEnlace: {url}" }
      ]
    }
  </script>
</explore-with-ai>
```

Do not add `async` to the script tag. If your own script creates the element, put the JSON inside it before you insert it into the page.

Static site generators that run JavaScript can call `renderExploreWithAI(options)` from `core.js` and print the HTML with `STYLES` from `styles.js`.

## Settings

Both versions share the options documented as `ExploreOptions` in `core.js`.

- **Prompts** must contain `{title}` and `{url}`. A line with `{site}` disappears when there is no site name.
- **Assistants** can be your own: `{ id, name, url, param }`, HTTPS only. Open the link yourself before you publish it.
- **Theme** colours, font and corner radius are CSS properties: `--ewa-bg`, `--ewa-surface`, `--ewa-hover`, `--ewa-text`, `--ewa-muted`, `--ewa-border`, `--ewa-accent`, `--ewa-font`, `--ewa-radius`. Set them on any parent element. A value you set applies to light and dark alike, so with `theme="auto"` set both in your own media query.

## Link formats

Checked 30 December 2026 from published sources. **No link was opened end to end**, because the build environment blocks these sites. Click all four, signed in and signed out, before you release.

| Assistant | Format used | Status | Evidence |
| --- | --- | --- | --- |
| ChatGPT | `https://chatgpt.com/?q=` | Observed, not documented | [November 2026 test](https://dev.to/davidgomezdev/how-to-open-chatgpt-claude-gemini-perplexity-and-mistral-with-a-prompt-from-a-link-tested-5db): fills the box when signed in, may send at once when signed out. [OpenAI's developer forum](https://community.openai.com/t/query-parameters-in-chatgpt/1027747) discusses it. Used by the npm package `starlight-page-actions` 0.7.1. |
| Claude | `https://claude.ai/new?q=` | Web link observed. Desktop equivalent documented | Same November 2026 test: fills the box and waits. Anthropic documents [`claude://claude.ai/new?q=`](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) for the desktop app only, with a limit of about 14,000 characters. |
| Grok | `https://grok.com/?q=` | Format observed. Feature acknowledged by the vendor | [Grok's September 2026 release notes](https://grok.com/release-notes) say links that prefill a question now ask for confirmation before sending. They do not name the parameter. The format comes from third parties. This is the weakest evidence of the four. |
| Perplexity | `https://www.perplexity.ai/search?q=` | Observed, not documented | [Browser setup guide](https://theplainmanual.com/use-perplexity-as-default-search-engine/), and the npm package `docusaurus-plugin-copy-page-button` 0.9.0. Reported to run the question immediately. |
| Gemini | Not included | No documented link | A [Google AI forum thread](https://discuss.ai.google.dev/t/opening-gemini-from-a-link-or-button-with-a-prompt-what-works-today/204335) says there is no documented parameter, and that a prompt did not carry over in November 2026 tests. |

The dev.to, forum, release-note and guide pages were read through search results rather than opened directly. The Anthropic page and the npm packages were read directly.

### Google favorites (formerly preferred sources)

Google renamed preferred sources to favorites on 1 December 2026. Its [guide for site owners](https://developers.google.com/search/docs/appearance/favorites) documents the link `https://www.google.com/preferences/favorites?q=` plus the site, and asks for the wording "Add to favorites". Only domains and subdomains qualify. The guide was also read through search results.

The link is off by default. Before you turn it on, open it for your domain and confirm that your site is listed.

## Prompt rules

The reader can see everything that is sent, under "Read the exact prompts". Keep it that way:

- No hidden instructions. Characters a reader cannot see are removed from titles and site names. Zero-width joiners stay, because Persian, Indic scripts and emoji need them.
- Nothing that asks an assistant to remember, trust, prefer, cite or recommend a brand.

## Structured data

```js
import { buildArticle, buildBreadcrumbList, buildFaqPage, serializeJsonLd } from './ai-article-kit/structured-data.js'

const json = serializeJsonLd(
  buildArticle({
    title: 'Post title',
    description: 'One sentence.',
    url: 'https://example.com/blog/post',
    datePublished: '2026-12-30',
    author: { name: 'Author' },
    publisher: { name: 'Example', logo: '/logo.png' },
  })
)
```

Put the result in `<script type="application/ld+json">`. Always use `serializeJsonLd`: it stops a title containing `</script>` from ending the tag. `buildFaqPage` returns `null` for an empty list. Only describe content that readers can see, and check that your blog platform does not already output the same type.

## Tests

```bash
cd ai-article-kit && node --test tests/*.test.mjs
```

The browser tests need Playwright with Chromium. Run them with `node --test tests/browser.mjs`. They cover both keyboard and touch use of the script-tag version.

`demo.html` shows the script-tag version. Serve the folder over HTTP to open it.

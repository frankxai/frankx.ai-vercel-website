/**
 * Explore with AI: prompt text, link building and markup.
 *
 * No dependencies and no imports from the host site. The React component and the
 * web component both render through this file, so they cannot drift apart.
 */

/**
 * @typedef {object} Assistant
 * @property {string} id
 * @property {string} name Shown on the button.
 * @property {string} url HTTPS page that accepts the prompt.
 * @property {string} param Query parameter that carries the prompt.
 *
 * @typedef {object} Prompt
 * @property {string} label Shown in the menu.
 * @property {string} [hint] One line under the label.
 * @property {string} template Must contain {title} and {url}. A line with {site} is dropped when no site name is set.
 *
 * @typedef {typeof DEFAULT_LABELS} Labels
 *
 * @typedef {object} ExploreOptions
 * @property {string} title Article title.
 * @property {string} url Canonical article URL, absolute http(s).
 * @property {string} [siteName]
 * @property {(string | Assistant)[]} [assistants] Built-in ids, your own definitions, or both.
 * @property {Prompt[]} [prompts]
 * @property {Partial<Labels>} [labels]
 * @property {'dark' | 'light' | 'auto'} [theme]
 * @property {2 | 3 | 4} [headingLevel]
 * @property {string} [favoritesSite] Site URL. When set, adds the Google favorites link.
 */

/**
 * Link formats checked on 2026-12-30. README.md lists the source for each one.
 * None of these web formats is documented by its vendor; all are observed.
 * Gemini is absent because Google documents no prefill link for it.
 * @type {Record<string, Assistant>}
 */
export const ASSISTANTS = {
  chatgpt: { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', param: 'q' },
  claude: { id: 'claude', name: 'Claude', url: 'https://claude.ai/new', param: 'q' },
  grok: { id: 'grok', name: 'Grok', url: 'https://grok.com/', param: 'q' },
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/search',
    param: 'q',
  },
}

export const DEFAULT_ASSISTANTS = ['chatgpt', 'claude', 'grok', 'perplexity']

const SOURCE_LINES = 'Title: {title}\nSite: {site}\nLink: {url}'
const CANNOT_OPEN = 'If you cannot open the link, say so instead of guessing.'

/** @type {Prompt[]} */
export const DEFAULT_PROMPTS = [
  {
    label: 'Key takeaways',
    hint: 'The main points, each with its evidence',
    template: `Read this article and list its key takeaways.\n\n${SOURCE_LINES}\n\nGive me up to seven points. For each one, name the evidence the article offers. ${CANNOT_OPEN}`,
  },
  {
    label: 'Why it matters',
    hint: 'Who it affects and what to double-check',
    template: `Read this article and explain why it matters.\n\n${SOURCE_LINES}\n\nTell me who it affects, what changes for them, and which claims I should check elsewhere. ${CANNOT_OPEN}`,
  },
  {
    label: '7-day action plan',
    hint: 'One task a day, with a way to check it',
    template: `Read this article and turn it into a 7-day action plan.\n\n${SOURCE_LINES}\n\nGive me one task per day, a time estimate, and how I will know it is done. ${CANNOT_OPEN}`,
  },
  {
    label: 'Apply this to my company',
    hint: 'It asks about your business first',
    template: `Read this article and help me apply it to my company.\n\n${SOURCE_LINES}\n\nFirst ask me what we do, how big the team is and what we are working toward. Then suggest up to three ways to apply it, with the cost and the main risk of each. ${CANNOT_OPEN}`,
  },
]

export const DEFAULT_LABELS = {
  heading: 'Explore with AI',
  intro:
    'Choose an assistant, then a question. It opens in a new tab with the title and link of this article filled in. Some assistants send the question right away.',
  questionsFor: 'Questions for {assistant}',
  opensIn: 'in {assistant}, opens in a new tab',
  readPrompts: 'Read the exact prompts',
  favorites: 'Add to favorites on Google',
  newTab: 'opens in a new tab',
}

const MAX_TITLE_LENGTH = 300
// U+FE0F stays: it selects the colour form of an emoji.
const INVISIBLE =
  /\u00AD|\u034F|\u061C|[\u115F\u1160]|[\u17B4\u17B5]|[\u180B-\u180F]|[\u200B\u200E\u200F]|[\u202A-\u202E]|[\u2060-\u206F]|\u3164|[\uFE00-\uFE0E]|\uFEFF|\uFFA0|[\u{E0000}-\u{E0FFF}]/gu

/**
 * One visible line of text. Removes characters a reader could not see in the
 * prompt box (zero-width spaces, direction overrides, blank fillers, tag characters
 * and supplementary variation selectors). Zero-width joiners stay because Persian,
 * Indic scripts and emoji need them.
 * @param {string} value
 */
export function cleanText(value) {
  return Array.from(String(value))
    .filter((char) => !/^[\uD800-\uDFFF]$/.test(char))
    .join('')
    .replace(INVISIBLE, '')
    .replace(/[\s\u0000-\u001F\u007F-\u009F]+/g, ' ')
    .trim()
}

/** @param {string} title */
export function cleanTitle(title) {
  const text = cleanText(title)
  if (!text) throw new TypeError('Explore with AI needs an article title.')
  const chars = Array.from(text)
  if (chars.length <= MAX_TITLE_LENGTH) return text
  return `${chars.slice(0, MAX_TITLE_LENGTH - 1).join('').trimEnd()}…`
}

/** @param {string} url */
export function cleanArticleUrl(url) {
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    throw new TypeError(`Explore with AI needs an absolute article URL, got "${url}".`)
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new TypeError(`Explore with AI needs an http(s) article URL, got "${url}".`)
  }
  return parsed.href
}

/**
 * @param {string} template
 * @param {{ title: string, url: string, siteName?: string }} article
 */
export function buildPrompt(template, article) {
  if (!template.includes('{title}') || !template.includes('{url}')) {
    throw new TypeError('Every prompt template must contain {title} and {url}.')
  }
  /** @type {Record<string, string>} */
  const values = {
    title: cleanTitle(article.title),
    url: cleanArticleUrl(article.url),
    site: cleanText(article.siteName ?? ''),
  }
  return template
    .split('\n')
    .filter((line) => values.site || !line.includes('{site}'))
    .join('\n')
    .replace(/\{(title|url|site)\}/g, (_, key) => values[key])
}

/**
 * @param {Assistant} assistant
 * @param {string} prompt
 */
export function buildAssistantUrl(assistant, prompt) {
  const target = new URL(assistant.url)
  if (target.protocol !== 'https:') {
    throw new TypeError(`Assistant "${assistant.id}" needs an https URL.`)
  }
  // encodeURIComponent writes spaces as %20. URLSearchParams would write "+",
  // which some pages show literally.
  const separator = target.search ? '&' : '?'
  return `${target.origin}${target.pathname}${target.search}${separator}${encodeURIComponent(assistant.param)}=${encodeURIComponent(prompt)}`
}

/** @param {(string | Assistant)[]} assistants */
export function resolveAssistants(assistants) {
  return assistants.map((entry) => {
    if (typeof entry !== 'string') return entry
    if (!Object.hasOwn(ASSISTANTS, entry)) {
      throw new TypeError(
        `Unknown assistant "${entry}". Built in: ${Object.keys(ASSISTANTS).join(', ')}.`
      )
    }
    return ASSISTANTS[entry]
  })
}

/**
 * Google's favorites tool, called preferred sources before December 2026.
 * It accepts domains and subdomains only, so any path is dropped.
 * @param {string} site
 */
export function buildGoogleFavoritesUrl(site) {
  const { hostname } = new URL(cleanArticleUrl(site))
  return `https://www.google.com/preferences/favorites?q=${encodeURIComponent(hostname)}`
}

/** @param {string} value */
export function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const CHEVRON =
  '<svg class="ewa-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
const LINK_ATTRIBUTES = 'target="_blank" rel="nofollow noopener noreferrer"'

/**
 * The full block as an HTML string. Links are real anchors inside native
 * <details>, so they work before and without JavaScript.
 * @param {ExploreOptions} options
 */
export function renderExploreWithAI(options) {
  const labels = { ...DEFAULT_LABELS, ...options.labels }
  const assistants = resolveAssistants(options.assistants ?? DEFAULT_ASSISTANTS)
  const theme = options.theme ?? 'auto'
  const level = options.headingLevel ?? 2
  if (!['dark', 'light', 'auto'].includes(theme)) throw new TypeError(`Unknown theme "${theme}".`)
  if (!assistants.length) throw new TypeError('Explore with AI needs at least one assistant.')
  if (options.prompts?.length === 0) throw new TypeError('Explore with AI needs at least one prompt.')
  if (![2, 3, 4].includes(level)) throw new TypeError(`Unknown heading level "${level}".`)

  const prompts = (options.prompts ?? DEFAULT_PROMPTS).map((prompt) => ({
    ...prompt,
    text: buildPrompt(prompt.template, options),
  }))

  const menus = assistants.map((assistant) => {
    /** @param {string} label */
    const named = (label) => escapeHtml(label.split('{assistant}').join(assistant.name))
    const items = prompts.map(
      (prompt) =>
        `<li><a class="ewa-option" href="${escapeHtml(buildAssistantUrl(assistant, prompt.text))}" ${LINK_ATTRIBUTES}>` +
        `<span class="ewa-label">${escapeHtml(prompt.label)}</span><span class="ewa-sr"> ${named(labels.opensIn)}</span>` +
        (prompt.hint ? `<span class="ewa-hint">${escapeHtml(prompt.hint)}</span>` : '') +
        '</a></li>'
    )
    return (
      `<details class="ewa-menu" data-ewa-menu><summary class="ewa-button"><span translate="no">${escapeHtml(assistant.name)}</span>${CHEVRON}</summary>` +
      `<ul class="ewa-panel" aria-label="${named(labels.questionsFor)}">${items.join('')}</ul></details>`
    )
  })

  const promptList = prompts.map(
    (prompt) =>
      `<li><strong>${escapeHtml(prompt.label)}</strong><p class="ewa-prompt" dir="auto">${escapeHtml(prompt.text)}</p></li>`
  )

  const favorites = options.favoritesSite
    ? `<a class="ewa-button ewa-favorites" href="${escapeHtml(buildGoogleFavoritesUrl(options.favoritesSite))}" ${LINK_ATTRIBUTES}>${escapeHtml(labels.favorites)}<span class="ewa-sr">, ${escapeHtml(labels.newTab)}</span></a>`
    : ''

  return (
    `<section class="ewa" data-theme="${theme}" aria-label="${escapeHtml(labels.heading)}">` +
    `<h${level} class="ewa-heading">${escapeHtml(labels.heading)}</h${level}>` +
    `<p class="ewa-intro">${escapeHtml(labels.intro)}</p>` +
    `<div class="ewa-row">${menus.join('')}</div>` +
    `<details class="ewa-prompts"><summary>${escapeHtml(labels.readPrompts)}</summary><ul>${promptList.join('')}</ul></details>` +
    `${favorites}</section>`
  )
}

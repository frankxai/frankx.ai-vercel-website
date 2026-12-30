/**
 * <explore-with-ai> for any page, no framework and no build step:
 *
 *   <script type="module" src="/ai-article-kit/explore-with-ai.js"></script>
 *   <explore-with-ai site-name="Example"></explore-with-ai>
 *
 * Optional JSON child with any option from core.js. Attributes win over it:
 *   <script type="application/json">{ "labels": { "heading": "Ask an assistant" } }</script>
 */
import { renderExploreWithAI } from './core.js'
import { attachMenuBehavior } from './behavior.js'
import { STYLES } from './styles.js'

function pageUrl() {
  const canonical = /** @type {HTMLLinkElement | null} */ (
    document.querySelector('link[rel~="canonical"][href]')
  )
  return canonical?.href || `${location.origin}${location.pathname}`
}

function pageTitle() {
  const social = document.querySelector('meta[property="og:title"]')?.getAttribute('content')
  return social || document.querySelector('h1')?.textContent || document.title
}

class ExploreWithAIElement extends HTMLElement {
  static observedAttributes = [
    'article-title',
    'url',
    'site-name',
    'assistants',
    'theme',
    'heading-level',
    'favorites-site',
  ]

  /** @type {(() => void) | undefined} */
  #detach

  connectedCallback() {
    this.#render()
  }

  disconnectedCallback() {
    this.#detach?.()
    this.#detach = undefined
  }

  attributeChangedCallback() {
    if (this.isConnected && this.shadowRoot) this.#render()
  }

  #render() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
    this.#detach?.()
    this.#detach = undefined
    try {
      const json = this.querySelector('script[type="application/json"]')?.textContent
      const settings = json ? JSON.parse(json) : {}
      const assistants = this.getAttribute('assistants')
        ?.split(',')
        .map((id) => id.trim())
        .filter(Boolean)
      const level = this.getAttribute('heading-level')
      const theme = this.getAttribute('theme')
      const html = renderExploreWithAI({
        ...settings,
        title: this.getAttribute('article-title') || settings.title || pageTitle(),
        url: this.getAttribute('url') || settings.url || pageUrl(),
        siteName: this.getAttribute('site-name') ?? settings.siteName,
        favoritesSite: this.getAttribute('favorites-site') ?? settings.favoritesSite,
        ...(assistants ? { assistants } : {}),
        ...(level ? { headingLevel: /** @type {2 | 3 | 4} */ (Number(level)) } : {}),
        ...(theme ? { theme: /** @type {'dark' | 'light' | 'auto'} */ (theme) } : {}),
      })
      root.innerHTML = `<style>:host { display: block; width: 100%; }${STYLES}</style>${html}`
      this.#detach = attachMenuBehavior(root)
    } catch (error) {
      // A broken setting must not leave half a widget in a published article.
      root.innerHTML = ''
      console.error('<explore-with-ai> did not render:', error)
    }
  }
}

if (!customElements.get('explore-with-ai')) {
  customElements.define('explore-with-ai', ExploreWithAIElement)
}

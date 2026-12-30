/**
 * Menu niceties on top of native <details>: one menu open at a time, Escape
 * closes and returns focus, and clicking or tabbing elsewhere closes.
 *
 * @param {HTMLElement | ShadowRoot} root Element or shadow root holding the rendered block.
 * @returns {() => void} Removes every listener.
 */
export function attachMenuBehavior(root) {
  const page = root.ownerDocument
  const openMenus = () =>
    /** @type {HTMLDetailsElement[]} */ (
      Array.from(root.querySelectorAll('details[data-ewa-menu][open]'))
    )

  /** @param {Event} event */
  const onToggle = (event) => {
    const opened = /** @type {HTMLDetailsElement} */ (event.target)
    if (!opened.open || !opened.matches('[data-ewa-menu]')) return
    for (const menu of openMenus()) if (menu !== opened) menu.open = false
    // On narrow screens a closing menu above moves this one up, maybe off screen.
    opened.querySelector('summary')?.scrollIntoView({ block: 'nearest' })
  }

  /** @param {Event} event */
  const onKeydown = (event) => {
    if (/** @type {KeyboardEvent} */ (event).key !== 'Escape') return
    const [menu] = openMenus()
    if (!menu) return
    menu.open = false
    menu.querySelector('summary')?.focus()
  }

  /** @param {Event} event */
  const onLinkClick = (event) => {
    const target = /** @type {Element} */ (event.target)
    const menu = /** @type {HTMLDetailsElement | null | undefined} */ (
      target.closest('.ewa-option')?.closest('details')
    )
    if (!menu) return
    menu.open = false
    menu.querySelector('summary')?.focus({ preventScroll: true })
  }

  // Not pointerdown or focusout: closing a menu there shifts the layout before the press ends,
  // so the tap would miss whatever the reader aimed at.
  /** @param {Event} event */
  const onPageClick = (event) => {
    const path = event.composedPath()
    for (const menu of openMenus()) if (!path.includes(menu)) menu.open = false
  }

  // The open menu floats over what follows it, so it must not cover the next focused link.
  /** @param {KeyboardEvent} event */
  const onPageKeyup = (event) => {
    if (event.key === 'Tab') onPageClick(event)
  }

  // "toggle" does not bubble, so listen in the capture phase.
  root.addEventListener('toggle', onToggle, true)
  root.addEventListener('keydown', onKeydown)
  root.addEventListener('click', onLinkClick)
  page.addEventListener('click', onPageClick)
  page.addEventListener('keyup', onPageKeyup)
  return () => {
    root.removeEventListener('toggle', onToggle, true)
    root.removeEventListener('keydown', onKeydown)
    root.removeEventListener('click', onLinkClick)
    page.removeEventListener('click', onPageClick)
    page.removeEventListener('keyup', onPageKeyup)
  }
}

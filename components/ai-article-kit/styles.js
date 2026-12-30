/**
 * Styles as a string so the React component and the shadow root share one copy.
 * Override any --ewa-* property from your own CSS; the values here are fallbacks.
 */
const LIGHT = `
  --_bg: var(--ewa-bg, #f7f7f8);
  --_surface: var(--ewa-surface, #ffffff);
  --_hover: var(--ewa-hover, #ececef);
  --_text: var(--ewa-text, #17171a);
  --_muted: var(--ewa-muted, #55555e);
  --_border: var(--ewa-border, #cfcfd6);
  --_accent: var(--ewa-accent, #047857);
  color-scheme: light;`

const DARK = `
  --_bg: var(--ewa-bg, #111216);
  --_surface: var(--ewa-surface, #1a1a1f);
  --_hover: var(--ewa-hover, #252530);
  --_text: var(--ewa-text, #f4f4f5);
  --_muted: var(--ewa-muted, #b4b4bd);
  --_border: var(--ewa-border, #3a3a4a);
  --_accent: var(--ewa-accent, #34d399);
  color-scheme: dark;`

export const STYLES = `
.ewa {${LIGHT}
  container-type: inline-size;
  position: relative;
  padding: 24px;
  border: 1px solid var(--_border);
  border-radius: var(--ewa-radius, 16px);
  background: var(--_bg);
  color: var(--_text);
  font-family: var(--ewa-font, inherit);
  font-size: 16px;
  line-height: 1.5;
  text-align: start;
  overflow-wrap: anywhere;
}
.ewa[data-theme="dark"] {${DARK}
}
@media (prefers-color-scheme: dark) {
  .ewa[data-theme="auto"] {${DARK}
  }
}
.ewa *, .ewa *::before, .ewa *::after { box-sizing: border-box; }
.ewa .ewa-heading { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 600; text-wrap: balance; color: var(--_text); }
.ewa .ewa-intro { margin: 8px 0 0; max-width: 62ch; font-size: 16px; color: var(--_muted); }
.ewa .ewa-row { position: relative; display: grid; gap: 8px; margin-top: 20px; }
.ewa summary { cursor: pointer; list-style: none; }
.ewa :is(a, summary) { scroll-margin-block: 96px; }
.ewa summary::-webkit-details-marker { display: none; }
.ewa .ewa-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 48px;
  padding: 10px 16px;
  border: 1px solid var(--_border);
  border-radius: 12px;
  background: var(--_surface);
  color: var(--_text);
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  touch-action: manipulation;
}
.ewa .ewa-button:hover, .ewa .ewa-menu[open] > .ewa-button { background: var(--_hover); border-color: var(--_accent); }
.ewa .ewa-chevron { flex: none; color: var(--_muted); transition: transform 150ms ease-out; }
.ewa .ewa-menu[open] .ewa-chevron { transform: rotate(180deg); }
.ewa :is(a, summary):focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
.ewa ul { margin: 0; padding: 0; list-style: none; }
.ewa .ewa-panel {
  display: grid;
  gap: 4px;
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--_border);
  border-radius: 12px;
  background: var(--_surface);
}
.ewa .ewa-option {
  display: block;
  height: 100%;
  min-height: 48px;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--_text);
  text-decoration: none;
}
.ewa .ewa-option:hover { background: var(--_hover); }
.ewa .ewa-label { font-weight: 600; }
.ewa .ewa-hint { display: block; color: var(--_muted); }
.ewa .ewa-prompts { margin-top: 16px; }
.ewa .ewa-prompts > summary {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--_text);
  text-decoration: underline;
  text-decoration-color: var(--_accent);
  text-underline-offset: 4px;
}
.ewa .ewa-prompts li { margin-top: 16px; }
.ewa .ewa-prompt { margin: 4px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 16px; color: var(--_muted); }
.ewa .ewa-favorites { width: fit-content; margin-top: 12px; }
.ewa .ewa-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@container (min-width: 560px) {
  .ewa .ewa-row { grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); }
  .ewa .ewa-panel {
    position: absolute;
    z-index: 20;
    top: 100%;
    inset-inline: 0;
    grid-template-columns: 1fr 1fr;
    box-shadow: 0 16px 40px rgb(0 0 0 / 0.28);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ewa .ewa-chevron { transition: none; }
}
`

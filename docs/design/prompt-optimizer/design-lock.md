# Prompt Optimizer — design lock

Route: `/tools/prompt-optimizer` (existing URL; replaces the "in progress" waitlist stub).
Contracts read: `design.md`, `taste.md`, brand pack `frankx/COPY.md` at `851a11b` (via `CREATOR.md`).
Not read: `frankxai/content-os` `knowledge/voice-observatory/` (no access from this session).

## Direction

Three were compared, all inside the settled tech-spectrum (emerald on void):

1. **Six-field form first.** Complete, but the reader fills a form before seeing anything work.
2. **One sentence in, live prompt out (chosen).** Two panes in the same layout as the Skill & Stack Composer. The first keystroke produces output; missing parts appear as questions beside it.
3. **Chat-style assistant.** Implies a model is answering. None is, so the frame would mislead.

Direction 2 won because the page proves itself before asking the reader for anything, and it reuses an instrument layout already on the site.

## Decisions

- No motion beyond colour transitions on the target buttons, removed under `prefers-reduced-motion`.
- Stated parts carry an emerald rule, missing parts an amber rule. Colour is paired with text ("found in your text", the question) so it is never the only signal.
- One primary action: copy. Its label says whether placeholders remain.
- The page says in the header that no model reads the text and that the tool cannot judge the idea.

## Screens

`screens/before-{375,768,1440}.png` and `screens/after-{375,768,1440}.png`, dark theme (the site has no light mode), dev server, Chromium.

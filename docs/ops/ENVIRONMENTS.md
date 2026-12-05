# R&D, testing and production for frankx.ai

Author: Claude (Opus 5.5), 2026-12-01, revision 1. Proposed in the PR that adds `scripts/qa/preview-qa.mjs`.

One path from idea to frankx.ai. Each stage has one place it runs and one check that moves work to the next stage.

| Stage | Where it runs | What moves it forward |
|---|---|---|
| R&D | `agent/<harness>/<scope>` branch, draft PR | Required CI (type-check, lint, strict language audit, build) green on the PR |
| Testing | Vercel preview of the PR head | `preview-qa/Preview` status green, plus a sign-off from a different harness via `tools/pr-gate.mjs` on the exact head SHA |
| Production | `main`, deployed by Vercel's git integration | `preview-qa/Production` status green on the merge commit |

## R&D

- Branch and draft PR as in `AGENTS.md` section 3. Commits with `[agent-wip]` in the subject never build a preview.
- Drafts skip previews by design (`scripts/should-deploy.sh`, build budget measured 2026-10-21). To see a draft rendered, put `[preview]` in a commit subject or push a `preview/<name>` branch.
- A green "Vercel" check on a draft can be a skipped build: its description reads "Canceled by Ignored Build Step". Treat it as no preview.

## Testing

- Marking the PR ready (or `[preview]`) builds a preview. When Vercel reports it, `.github/workflows/preview-qa.yml` runs `scripts/qa/preview-qa.mjs` against it.
- The check loads each route at 390px and 1280px in a Cloudflare-hosted browser and fails on: HTTP errors, an empty title, no `h1`, Next.js error text, horizontal scroll, content cut off at the right edge (even when a page wrapper hides the scrollbar), and console errors. Screenshots are uploaded as a run artifact.
- Run it by hand from any machine, with no local browser:

  ```bash
  CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
    node scripts/qa/preview-qa.mjs "<preview or share URL>" --routes /,/music
  ```

  A Vercel share link (`?_vercel_share=...`) works as the URL; the token is carried to every route and never printed in the summary.
- Interactive checks (clicks, forms, Lighthouse) use the `kitesurf` MCP, which drives the same Cloudflare browser from Claude Code, Codex or OpenCode.
- Merge only through `tools/pr-gate.mjs`; the maker never signs its own PR.

## Production

- Merging to `main` deploys. The same workflow then checks production and posts `preview-qa/Production` on the merge commit, which serves as the post-deploy smoke. This needs no secrets: without the Cloudflare token it checks the public https://frankx.ai with a Chromium on the GitHub runner.
- A red production status is fixed forward or rolled back in the Vercel dashboard by a human.

## Secrets the workflow needs (repo settings, set by Frank)

| Secret | Purpose |
|---|---|
| `CLOUDFLARE_BROWSER_TOKEN` | Cloudflare API token limited to Browser Rendering |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account that owns Browser Run |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Vercel "Protection Bypass for Automation" value, so the check can open SSO-protected previews |

Until the Cloudflare secrets are set, previews report a skip notice (never a pass) and production runs on the runner's Chromium.

Changing the checker itself runs a self-test job on the PR: unit tests, then a full production check from the PR's own code, with no secrets.

Browser Run cost: 10 browser hours a month are included, then $0.09 an hour (pricing read 2026-11-14). The default eight routes at two widths take about two minutes per deployment.

# Resource studio: runbook

Private Cloudflare experiment for `resources.frankx.ai`, built from the same pages as `www.frankx.ai/resources`. Production stays on Vercel. Merging puts one thing live: the two free tools from #1574, `/resources/career-navigator` and `/resources/architecture-review`, with their section on the current `/resources` page. Everything else answers 404 and `/resources` keeps its current page until Frank switches it on.

| Part | Where | Runs on |
|---|---|---|
| Rules, copy, offers, evidence, events, routes, tokens | `lib/resource-studio/` | both hosts |
| Pages and styles | `components/resource-studio/` | both hosts |
| Graphics, compiled from tool output | `public/images/resource-studio/` | both hosts |
| Worker, sign-in check, build, compiler | `experiments/resource-studio/` | Cloudflare only |
| Pages on frankx.ai, closed in production | `app/resources`, `app/advisory`, `app/mentorship` | Vercel |

There is one copy of every sentence. The experiment never becomes a second source.

## What was recovered

| Source | Kept | Left behind |
|---|---|---|
| PR #1490 (`d7e1c171`) | 45 minutes, proposed fee €300, request by email, manual scheduling | Its page and booking copy |
| PR #1492 (`cabbb022`) | Workshop photo, the meeting-notes example and its acceptance rules, now a working checker | Paper and cobalt look, the Oracle stage photo, the promise of a tested personal skill |
| Live `/resources` | URL, title, description, every outgoing link, the card-click event | Animated background, the Arcanea lead button, text hidden until JavaScript runs |

Both branches still exist, so nothing depends on this summary being complete.

## Hosting exception

The estate standard is Vercel. Frank asked for this experiment on Cloudflare, so this is an exception with an end: it hosts six prerendered pages and one event endpoint, holds no data that matters, and closes when the pages move. It does not set a precedent for other sites. The architecture document and the registry in the private repositories could not be read in the session that built this, so the exception still needs recording there.

What was checked against Cloudflare's documentation on 29 December 2026:

- **A custom domain on a Worker needs an active Cloudflare zone.** DNS for frankx.ai is served elsewhere, so `resources.frankx.ai` cannot attach to a Worker today.
- **`ctx.access` is not passed to Workers that use static assets.** The Worker therefore verifies the Access token itself, against the team's public keys, with issuer, audience and expiry required.
- **`run_worker_first` turns each file into a billable request.** That is the price of checking sign-in on every file.

### Address

| Option | DNS work | Trade-off |
|---|---|---|
| **Stay on `workers.dev` behind Access (recommended)** | None | The address is not `resources.frankx.ai`. For a private test that costs nothing |
| Cloudflare Pages custom subdomain | One CNAME at the current DNS host | Needs the Worker repackaged as a Pages project |
| Custom hostname through a zone that is already active | One CNAME at the current DNS host | More setup, for a host that is meant to close |
| Move frankx.ai DNS to Cloudflare | Whole zone | Puts the live site and email at risk for a test. Not worth it here |

## Cost

Workers Paid includes 10 million requests and 30 million CPU milliseconds a month, then $0.30 and $0.02 per million. A first visit is about 10 requests, so the included amount covers roughly one million first visits. Access turns strangers away before the Worker runs. The Worker has no AI, database, queue or cron binding and a 50 ms CPU limit. Analytics Engine is not billed today.

Not verified: the account's plan and whether it has a spend limit. Set a limit before the first deploy.

## Private rollout

Each step fails closed. Until the last one there is no address to visit.

1. `cd experiments/resource-studio && pnpm install --frozen-lockfile`
2. `npm run deploy:private`. It builds, runs the tests and uploads. `workers_dev` is false, so the Worker has no address.
3. In Zero Trust, add an Access application for the Worker `frankx-resources`, with the policy that already allows account members only.
4. On the Worker, set `TEAM_DOMAIN` and `POLICY_AUD` as plain variables. Missing values mean 403 for everybody.
5. Turn on the `workers.dev` address in the dashboard. Leave preview addresses off.
6. From a browser that is not signed in, open `/`, `/advisory`, `/images/resource-studio/manifest.json` and `/robots.txt`. Every one must show the sign-in page or 403. If one does not, turn the address off.

`wrangler.jsonc` keeps `workers_dev: false`, so a later deploy closes the address again. Reopen it by hand. That is deliberate.

**Undo:** turn off the address, or delete the Worker. frankx.ai is unaffected either way.

## Approval before anything is public

The code has no public phase. `PHASE` accepts `private` or `retired`; anything else returns 403. Opening the host takes a reviewed change plus Frank's approval of:

- [ ] The name FrankX Advisory, after a Benelux trademark search (see `evidence.md`)
- [ ] €300 for Private AI Strategy and €200 for Applied AI Mentorship, both including VAT
- [ ] The headlines
- [ ] The workshop photo: who took it, and permission to use it
- [ ] The cancellation terms, including the withdrawal rules for consumers in the EU

There is no checkout. A request reaches Frank, who agrees a time and sends the invoice.

## The offer

This branch contains pull request #1574 and settles the two versions of the offer. #1574's record won: `lib/sessions/offers.ts` is the only place with a price, a length or an address.

| | Private AI Strategy | Applied AI Mentorship |
|---|---|---|
| Buyer | A founder or technology lead with one decision | An engineer or architect moving into applied AI |
| Page | `/advisory` | `/mentorship` |
| Session | 45 minutes, €300 including VAT | 45 minutes, €200 including VAT |
| Result | A written recommendation | A written 30-day plan |

Why one session each and not a four-week mentorship: a buyer can judge a finished example and a fixed price in a minute, and Frank can deliver it without holding a month of calendar. The four-week version stays on `/coaching`. It can become the next step for people who have already bought one session.

## The path from free to paid

| Step | What the reader gets | What it leads to |
|---|---|---|
| `/resources` | A payback calculator that opens on the founder example: 24 months, or never if the results are weaker | The decision workbook, or "have me check these numbers" |
| Any free tool | The whole result, in the browser, with no email | A list of what a session adds to that result |
| Two workbooks | The test on 20 real cases, the payback sum, the one-page decision; or a 30-day plan and test set | The same sheet, filled in with their case |
| `/advisory`, `/mentorship` | A free column and a paid column, line by line | One question to answer |

The paid pack goes past the free work in three ways: the workbook comes back filled in, the options are ruled out with reasons, and the client can send in the result of their own test within 60 days for one written reply. The calculator, the workbook and the founder pack share one sum, and a test compares all three. `scripts/build-advisory-workbooks.py` builds the workbooks.

What each page does, in order: says what the reader gets, shows the price and a finished example on the first screen, prints two whole packs, sets the free column beside the paid one, says who does the work with sources, explains the steps and the money, answers two objections, then asks one question. The form has one text box, a name and an address. A result from a tool travels with the request when the visitor leaves it attached.

The four packs are fictional and say so. Tests recompute their arithmetic. A cold reader found the first versions credited our own assumptions to the client; each strategy pack now names its weakest assumption and when to stop.

## Switching it on at frankx.ai

| Setting on the Vercel project | Opens |
|---|---|
| `SESSION_OFFERS_OPEN=true`, **and** every entry of `SESSION_APPROVALS` in `lib/sessions/offers.ts` | `/advisory`, `/mentorship`, `/advisory/experience` and the request form |
| `RESOURCE_STUDIO_OPEN=true` | The new `/resources`, `/resources/commitment-check`, `/resources/where-to-run`, `/advisory/experience` |

The sessions need both because of the rule in `lib/checkout-gate.ts`: an offer opens through a reviewed edit, never through an environment change alone. Frank approved the two prices on 29 December 2026. The delivery promises and the workshop photo are still open there, so the pages cannot open yet. The pages are prerendered, so a change needs a redeploy. Unset both to go back. Any other value counts as off. Previews are open so the pages can be reviewed.

One card on the current page has a plainer name, "Compare social media tools", because the shared style check rejects the old one. The new `/resources` keeps its address, title, description and every link of the current page, and a test compares the two lists. When it has been live for a while, delete `components/resources/ResourcesHub.tsx`.

When production serves the pages, set the Worker's `PHASE` to `retired`. It then sends each address to its permanent one with a 301. Delete the Worker and `experiments/resource-studio/` when the redirects have served their purpose. Until then the experiment is `noindex` and declares no canonical address.

## What Frank still has to decide about the offers around it

- **`/coaching`** offers a free call and the four-week Builder Sprint without a price. That can stay as the step after a session.
- **Case studies.** Pull requests #1557 and #1567 hold evidence-backed architecture studies. Both are drafts, so nothing here links to them. When #1557 is live, its first study belongs beside "open and run my work" on `/advisory`.

Copy for launch, the demo script, the before and after, and the source of every claim: `launch-kit.md`.

## How far the commitment check can be trusted

A line passes only when it says the same as one note, in both directions. An independent reviewer attacked it three times. The first two rounds found invented promises that passed, and the rule was rewritten each time. In the last round 5 of 58 invented lines still passed; 4 are now fixed and in the tests.

It compares words and does not understand them. Expect false alarms on reworded drafts, and expect that some wording nobody has tried yet will pass. The page says both. Do not describe it as verification.

## Measurement

Nine events with closed lists of values. Tools: viewed, used, kept, instructions copied, workbook downloaded. Offers: opened from a tool, viewed, request started, request sent. The names match the other tools on frankx.ai, so one funnel covers all four. No pasted text, amounts, addresses or identities. On Cloudflare they go to Analytics Engine; on frankx.ai to the existing `trackEvent`. Do Not Track and Global Privacy Control stop them on the experiment.

## Commands

| Purpose | Command |
|---|---|
| Shared rules | `pnpm run test:resource-studio` |
| Worker and sign-in | `cd experiments/resource-studio && npm test` |
| Browser, accessibility, screenshots | `npm run test:browser -- <folder for screenshots>` |
| From a tool to a request, nothing sent | `BASE_URL=http://localhost:3000 node scripts/tests/session-request.e2e.mjs` |
| Recompile graphics | `npm run graphics` |

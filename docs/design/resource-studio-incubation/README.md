# Resource studio: runbook

Private Cloudflare experiment for `resources.frankx.ai`, built to move into `www.frankx.ai/resources` later. Production stays on Vercel. No route on frankx.ai changes in this pull request.

| Part | Where | Runs on |
|---|---|---|
| Rules, copy, offers, evidence, events, routes, tokens | `lib/resource-studio/` | both hosts |
| Pages and styles | `components/resource-studio/` | both hosts |
| Graphics, compiled from tool output | `public/images/resource-studio/` | both hosts |
| Worker, sign-in check, build, compiler | `experiments/resource-studio/` | Cloudflare only |
| Tested move to frankx.ai | `integration.patch` | Vercel, later |

There is one copy of every sentence. The experiment never becomes a second source.

## What was recovered

| Source | Kept | Left behind |
|---|---|---|
| PR #1490 (`d7e1c171`) | 45 minutes, proposed fee €300, request by email, manual scheduling | Its page and booking copy |
| PR #1492 (`cabbb022`) | Workshop photo, the meeting-notes example and its acceptance rules, now a working checker | Paper and cobalt look, the Oracle stage photo, the promise of a tested personal skill |
| Live `/resources` | URL, title, description, every outgoing link, the card-click event | Animated background, the Arcanea lead button, text hidden until JavaScript runs |

Both branches still exist, so nothing depends on this summary being complete.

## Hosting exception

The estate standard is Vercel. Frank asked for this experiment on Cloudflare, so this is an exception with an end: it hosts five prerendered pages and one event endpoint, holds no data that matters, and closes when the pages move. It does not set a precedent for other sites. The architecture document and the registry in the private repositories could not be read in the session that built this, so the exception still needs recording there.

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
- [ ] The €300 fee, and a fee or range for the mentorship
- [ ] The five headlines
- [ ] The workshop photo: who took it, and permission to use it
- [ ] The mentorship terms, which come from the Builder Sprint on `/coaching`

An approved price is a dated record in `offers.ts`. Checkout stays null until one exists.

## Overlap with pull request #1574

#1574 was built at the same time and adds `/mentorship`, `/advisory`, two other tools and a section on `/resources`. The two branches merge without a code conflict, because this one changes no route. They disagree on the offer, and Frank has to choose:

| | This branch | #1574 |
|---|---|---|
| Applied AI Mentorship | Four weeks, one session a week, fee on request | One 45-minute session, €200 including VAT |
| Private AI Strategy | 45 minutes, proposed €300, VAT not stated | 45 minutes, €300 including VAT |
| Offer record | `lib/resource-studio/offers.ts` | `lib/sessions/offers.ts` |
| `/advisory` | In `integration.patch` only | A route, 404 in production until opened |

After the choice, one offer record stays and the other is deleted. If #1574 merges first, `integration.patch` no longer applies and has to be redone: keep its `/advisory`, and add its two tools to this navigation.

## Moving into frankx.ai

`integration.patch` is the whole move. It was applied to this branch, built and tested, then taken out again.

| Page | Permanent address | Today |
|---|---|---|
| Home | `/resources` | Exists. Content changes, address, title and description do not |
| Commitment check | `/resources/commitment-check` | New |
| Where to run it | `/resources/where-to-run` | New |
| Advisory | `/advisory` | New |
| Experience | `/advisory/experience` | New |

1. `git apply docs/design/resource-studio-incubation/integration.patch`
2. Run the gates, review a Vercel preview, merge.
3. When production serves the pages, set `PHASE` to `retired`. The host then sends each address to its permanent one with a 301.
4. Delete the Worker and `experiments/resource-studio/` when the redirects have served their purpose.

The live `/resources` page links to about 40 other pages. The patch keeps that directory below the two tools. Dropping it would cost those pages their internal links.

The experiment is `noindex` and declares no canonical address. A canonical pointing at pages that do not exist yet would be ignored.

## How far the commitment check can be trusted

A line passes only when it says the same as one note, in both directions. An independent reviewer attacked it three times. The first two rounds found invented promises that passed, and the rule was rewritten each time. In the last round 5 of 58 invented lines still passed; 4 are now fixed and in the tests.

It compares words and does not understand them. Expect false alarms on reworded drafts, and expect that some wording nobody has tried yet will pass. The page says both. Do not describe it as verification.

## Measurement

Six events with closed lists of values: opened, used, exported, instructions copied, offer viewed, request started. No pasted text, amounts, addresses or identities. On Cloudflare they go to Analytics Engine; on frankx.ai to the existing `trackEvent`. Do Not Track and Global Privacy Control stop them on the experiment.

## Commands

| Purpose | Command |
|---|---|
| Shared rules | `pnpm run test:resource-studio` |
| Worker and sign-in | `cd experiments/resource-studio && npm test` |
| Browser, accessibility, screenshots | `npm run test:browser -- ../../docs/design/resource-studio-incubation/screens` |
| Recompile graphics | `npm run graphics` |

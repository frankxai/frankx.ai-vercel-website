# Delivery loop

goal: every merged change reaches a user, verified, on a domain the operator controls.
judge: the live URL answers 200 for the changed route, and the deploy shows the merge commit.
units:
  - production unfreeze (Vercel project re-link + redeploy)
  - design-evidence captures for UI PRs
  - draft backlog triage (96 drafts, none stale by age)
next: sign in to Vercel and re-link the starlightintelligence-ai project, then redeploy main.

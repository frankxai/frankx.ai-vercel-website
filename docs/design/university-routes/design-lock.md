# University experience: design lock

1 December 2026, revision 2. Scope: `/partnerships/universities` (public) and `/partnerships/proposal/uva-rec-impact` (unlisted).

## Brief

Frank's "Operation Academia" brief: reposition away from an AI workshop provider, open on "What will your university create next?", present five signature experiences, a technology ecosystem, an open library, founder authority and buyer journeys, and give the Amsterdam fellowship page its own identity. Headlines and supporting copy marked in the brief are used verbatim.

## Baseline

`screens/before-*.jpg`, captured from a local build of `main` at 2628cf4 (the production domain is not reachable from the build container).

## Direction

Frank set the direction in the brief, so no three-way comparison was run for revision 2: obsidian, warm ivory, champagne, glass and titanium; full-bleed cinematic stills; editorial serif headlines; asymmetric rows. Revision 1 (seat chooser on the Mini Frank campus edition) is superseded and its hero, workbench and chooser components are removed.

## Departures from the site contract, made on Frank's instruction

- Palette is page-scoped champagne on obsidian with ivory bands, in place of the site's emerald spectrum.
- Headline lines and supporting copy animate on load. `taste.md` says type does not animate.
- Mini Frank no longer leads either page.

## What is locked

- Styles live in `components/partnerships/uva/academia.module.css`. No new dependency: GSAP, ScrollTrigger and `@gsap/react` were already installed.
- Motion: hero reveal, hero parallax, section reveals and image wipes. All of it sits behind `prefers-reduced-motion: no-preference`; with reduced motion the page renders complete and still. Scroll is native. GSAP Flip is not used.
- Fees on the page come only from `university-programmes.ts`. The two formats without an approved fee show "Quoted per programme".
- Technology companies carry one of two labels: "In daily use" or "Referral partner". Referral links exist only for Higgsfield, ElevenLabs and Apify, the three active programmes in `data/affiliate/programs.json`.
- Universities and labs appear as linked names of their own courses and publications. No institutional logos.

## Open

See the pull request for outstanding decisions, unverified claims and checks not run.

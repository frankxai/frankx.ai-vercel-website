# University experience: design lock

1 December 2026, revision 2. Scope: `/partnerships/universities` (public) and `/partnerships/proposal/uva-rec-impact` (unlisted).

## Brief

Frank's "Operation Academia" brief: reposition away from an AI workshop provider, open on "What will your university create next?", present five signature experiences, a technology ecosystem, an open library, founder authority and buyer journeys, and give the Amsterdam fellowship page its own identity. Headlines and supporting copy marked in the brief are used verbatim.

## Baseline

Before and after captures were taken from local builds (`main` at 2628cf4 for the baseline). Only the latest Amsterdam captures are kept in `screens/`; the full set exceeds the repo media budget and stays outside git.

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

## Revision 3, Amsterdam page (1 December 2026)

Frank's editorial brief: the page should read as a personal invitation, with less generated-sounding copy and faster motion.

- Order: hero, introduction, what has happened, three initiatives, 90 days and six months, experience record, teaching, research, working together, sites and demos.
- The six-strand studio and the openings table are removed; the three initiatives replace them.
- One conceptual still remains above the fold and one in the research opener. The introduction uses a real photograph.
- Motion: hero image settles over 1.2s (the only slow move). Headline lines 0.4s, other hero text 0.3s, section reveals 0.5s, staggers 0.04 to 0.05s. Hero parallax, scrubbed image scaling and the slow image wipes are removed on both pages. Hover transitions are 0.16s.
- Named people and correspondence are not published.

## Open

See the pull request for outstanding decisions, unverified claims and checks not run.

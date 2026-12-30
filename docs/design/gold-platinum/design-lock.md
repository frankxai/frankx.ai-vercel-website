# /gold-and-platinum: design lock

30 December 2026. New page. No page sold a full year before this one.

## Three directions

1. **Two tier cards side by side.** Fast to compare. Rejected: `taste.md` refuses card walls, and €10,000 beside €100,000 invites a feature count between two things for different buyers.
2. **A short quiz that picks the tier.** Rejected: it hides the price and adds clicks before a buyer knows what a year is.
3. **The year itself as a timeline (chosen).** The reader sees what happens and when, then the price, then Platinum as the larger version. It explains twelve months of service better than a list of features.

## Decisions

- Amber is the only accent. It marks Gold, the timeline and the main action. Platinum stays white.
- Poppins for headings, Inter for text, page `#0a0a0b`, panels `#111113`. Body text is 18px.
- One main action, "Apply for Gold". The form has five fields and a consent box.
- The deadline is written as a date. There is no countdown and no struck-through price. The price changes in `data/annual-tiers.ts` at the deadline, and a test checks it. The page renders on every visit, because a cached copy would show the old price to the first visitor after midnight.
- The page says that there are no Gold or Platinum clients to quote yet.
- No scroll or text animation. Buttons change colour and press slightly; the question marker does not animate with reduced motion.

## Assets

The photograph of Frank is real, reused unchanged from `/orchestrator-lab`, with the caption used on `/connect`.

## Sources

Marketing brief and copy rules: `starlight-design-intelligence` at `d2486a379b2eb57946e47c230e28e9b6c33d9aba`.

## Screens

`screens/before-founders-circle-*` is the page that led here before. `screens/gold-platinum-*` and `screens/after-founders-circle-*` come from the production build at 1440, 768 and 390 px.

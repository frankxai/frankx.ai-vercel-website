# Resource studio

One idea carries every page: a line from a claim to what supports it. In the commitment check it joins a draft to the notes. In the hosting decision it joins an answer to the option it rules out. On the experience page it joins a role to its source. A dashed amber line is a claim that does not hold.

Three directions were compared, see `directions/`:

| Direction | Verdict |
|---|---|
| **A. Evidence threads** | Chosen. The picture is the working tool, and the same idea fits both tools and the experience page |
| B. Console | Clear for frequent users, but it looks like every other AI dashboard |
| C. Paper desk | Warm and closest to PR #1492. It leaves the FrankX dark ground, so the move into frankx.ai would jar |

Locked: fixed sidebar on the left, a menu from 1080 px down. FrankX dark surfaces from `tailwind.config.js`, copied into `tokens.ts` and held equal by a test. Emerald means supported or act. Amber means not supported or ruled out, and always comes with an icon and words. Poppins for headings, Inter for the rest, body text 16 px. One movement, 420 ms, when a result changes. None under reduced motion.

Offer pages put the finished document on paper, in the values of `paper` in `tokens.ts`. It is the one light surface, because it is the one thing the buyer keeps. Threads there join what the client brings to what comes back. The two tools from #1574 use the same menu, paper and emerald.

First screen of an offer page, held by a browser test at 1440 and 375 px: headline, price, button, who does the work, and the example.

Every thread also exists as a number or a sentence. Phones, screen readers and pages without JavaScript lose nothing.

Headlines are candidates until Frank approves them.

Base revision: 2581302, with #1574 at 2cf8785 merged in. Before: `before/`. After: `screens/`, the pages inside frankx.ai at 1440 and 375 px, and the experiment menu. Automated checks also cover 768 and 320 px. Brand pack: starlight-design-intelligence `66816b36392583b5a054f0910e66a38bed9e894b`. Constitution: `e25fab4c5a0dac2ea8c7b91e9397972f5af4b454`.

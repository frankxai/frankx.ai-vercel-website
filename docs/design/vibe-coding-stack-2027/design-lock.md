# Vibe coding hub, post and guides

Three directions were compared; the boards are in boards.png. A, the ladder, won because a reader arrives with a situation ("my app has users now") and needs to find their place before they compare tools. B, a wall of tool cards, repeats one shape thirteen times and ranks nothing. C, a price sheet first, suits the reader who already knows the tools, so its table and calculator became the later sections of A.

The pages stay inside the site's language: #0a0a0b ground, emerald as the accent with cyan for "move up when", Poppins for headings, Inter for body at 16 px or more, JetBrains Mono for amounts. Tools are rows divided by hairlines. There is one filled button per page. Nothing animates.

The header art is drawn in code by render-visuals.cjs. Loose lines pass four stages and leave as five straight channels. It contains no logos and no generated imagery. Videos load only after a click and come from the makers' channels, except three credited to the person who made them.

Prices and facts live in data/vibe-coding-stack.json. The hub, the post, the calculator and every guide read that file, so a price changes in one place. A contract test fails when a guide drops its facts panel or the post quotes a different total.

Change class: additive. New routes are /resources/vibe-coding, /blog/vibe-coding-stack-2027 and nine guides. /guides/claude-code-getting-started keeps its URL and gets new content. The homepage is untouched.

Base revision: 1106135. Frontier Experience Constitution revision: e25fab4c5a0dac2ea8c7b91e9397972f5af4b454. Brand pack revision: 9a5c2897ca4f4117dd652c063f62a932410ca7f6. Screenshots at 390, 768 and 1440 px are in screens/; the pages these link from are in before/.

Review record, 2 January 2027. Three reviewers who did not write the pages read the working tree. Facts: 25 findings, all high and medium ones fixed. Design: 82 of 100 before its fixes, not scored again. Editorial: 73, then 88 of 100 after the rewrite, and the seven remaining wording fixes were applied after that score. All reviewers came from the same provider as the author, so the repository's cross-provider review is still open.

Left open: small text, contrast and breadcrumb wrapping in the shared blog and guide templates, which these pages inherit. Video thumbnails could not load in the build sandbox, so the screenshots show an empty poster frame.

Release record, pull request 1605. The production build, type-check, lint, language, claims and link checks passed on the final content. Before merging, open the pages on the preview to check the video posters, and read the prices again on the day of release.

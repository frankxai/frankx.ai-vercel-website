# FrankX student workshop identity repair

Reviewed against FrankX main `4a113b7645037bbbdb08db74ff2fefcd8cde0ba9` and [the Frontier Experience Constitution](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/e25fab4c5a0dac2ea8c7b91e9397972f5af4b454/portfolio/frontier-experience-constitution.md).

A student opens the worksheet, navigates to Ikigai, fills the exercise and resumes it after a reload. The production HTML on 28 November linked two empty assets. The quick-action stack obscured “Go to Ikigai” at 390 px. An accessibility scan found 27 controls missing accessible names.

- Use the site's deployed path-F favicon at its existing URL. Across the broader site, the faceted animal-head PNG/ICO family and F mark have no reconciled master. Frank Riemer owns selection. Both are recorded in the [identity manifest](../../../identity/brand-manifest.json).
- For link previews, derive the image from the brushstroke composition already published as the [Ikigai workshop social card](../../../app/workshops/ikigai-branding/layout.tsx). Preserve framing. The JPEG export is 1200 × 670 and 61,228 bytes. Keep it under 150 KiB and keep it out of the page body.
- Place quick actions in the document flow when side gutters cannot accommodate the dock. Keep the repeated contextual save controls. Honor reduced motion for back-to-top.
- Preserve workshop text, input storage keys and saved answers. Connect visible labels to their controls, and name read-only prompts by their purpose.

## Browser evidence

[390 px](screens/workshop-390.jpg) · [768 px](screens/workshop-768.jpg) · [1440 px](screens/workshop-1440.jpg). All three local captures used Chromium, DPR 1, reduced motion and the normal static entry point. Each exercised prefill, editing, save and reload. See [measurements](checks.json). At 390 px an independent visual inspection of the initial capture found the obstructed first action. A second independent inspection of the revised 390 px capture confirmed that the Signal copy and both primary actions are fully visible.

## Release

A single commit reverts the repair and inventory together. No data migration. Existing empty URLs are recorded for backward tracing. The private candidate vectors remain in the portfolio review authorities. Owner selection and commercial rights are unverified. [Portfolio reconciliation](https://github.com/frankxai/agentic-ops/issues/550)

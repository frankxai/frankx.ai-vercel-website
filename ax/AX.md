# FrankX discovery and pricing

The two discovery endpoints are Next routes. No static file shadows them. The catalogue retains the site's entries and points to the existing server card. Both card URLs use the same implementation. Read available tools and their input schemas through MCP tools/list. A name and description cannot tell a caller which fields are required.

The published pricing cards are authoritative. Keep the existing server-rendered page. The generator produces a selected comparison for offline review. The extra table, generated FAQs and speculative offers are excluded from the pricing page. Do not mount the review artifact above the cards. The generator does not edit the homepage, the checkout or the app's robots and llms.txt routes.

## Checks

1. Read the current pricing cards, their links and the real order state. Keep the quarterly period and the starting price explicit. A launch list or application carries no purchase guarantee.
2. Run `node scripts/ax-sync.mjs`, then `node scripts/ax-sync.mjs --check`. The latter checks that generated files match the manifest. A separate review must check the manifest against the cards.
3. Run `node --test scripts/tests/ax-pricing-discovery.test.mjs scripts/tests/mcp-server-card.test.mjs`. Verify conditional requests on both well-known routes in the integrated app.
4. Only a fixed one-time price with explicit, verified availability can generate an offer. No current entry has that verification. Recheck the source package before refreshing the vendored renderer.

---
platform: "x"
content_type: "thread"
generated_date: "2026-12-21"
status: "staged-awaiting-approval"
version: "opencode-2026-12-21"
approval_note: "External send is human-gated. Frank approves before anything posts."
---

# X threads, 21 December 2026

## Thread 1: Managed AI agent teams cost

1/ Managed AI agent services published entry prices from $200 to $5,000 a month in December 2026, with setup fees from $2,500 to $37,500. Self-serve builders start near $24 a month. Compared 15 companies' rate cards: https://frankx.ai/blog/managed-ai-agent-team-cost-2026

2/ Four questions separate two quotes at the same monthly price: who holds the tenant, what proof arrives per outcome, how scope is sold, and how the contract ends.

3/ Most vendors in the set send a report they wrote: a weekly task list, a pass/fail log or a self-reported ROI page. None described a receipt tied to a record in the customer's own provider console.

4/ Scope varies widely. One service sells by agent count from $5,000 a month. Another sells a flat $2,500 with unlimited adjustments. One waives a $5,000 setup fee for a 12-month plan.

5/ Full comparison with sources and pricing dates: https://frankx.ai/blog/managed-ai-agent-team-cost-2026

## Thread 2: Outcome receipts

1/ A weekly report of hours saved asks the buyer to trust the vendor's own number. An outcome receipt ties each event to an ID the customer can open in their own Twilio or email provider console. Draft spec now published: https://frankx.ai/blog/outcome-receipts-ai-agents-2026

2/ A receipt answers three questions: did the outcome happen, has the record changed since, and was anything left out. The third needs a weekly reconciliation that counts every input event, including skipped ones.

3/ A signature proves the bytes were not changed after signing. It does not prove every event was recorded. The external anchor and the reconciliation count carry that weight.

4/ One receipt records the event source, the action and its reason code, maker and verifier separately, the approval mode and the hash chain link. Bodies stay in the customer's bucket; the receipt keeps hashes and references.

5/ Six questions to ask any managed agent vendor before signing: https://frankx.ai/blog/outcome-receipts-ai-agents-2026

## Thread 3: Privacy-first analytics

1/ frankx.ai added cookieless Cloudflare Web Analytics behind a DNT/GPC gate. Nothing loads until the browser's privacy signal allows measurement, and the beacon runs only on frankx.ai and www.frankx.ai. Write-up: https://frankx.ai/blog/privacy-first-analytics-cloudflare-2026

2/ The CSP allows exactly two hosts: static.cloudflareinsights.com in script-src and cloudflareinsights.com in connect-src. Without them the browser blocks the beacon and the console shows the error.

3/ Visitors with DNT, GPC or a script blocker are not counted. Treat the Cloudflare figure as a floor, and compare weeks under the same gate.

4/ Earlier lesson on Vercel Web Analytics: a beforeSend filter returned a bare path and the script dropped every pageview from 11 July 2026 until it returned a full origin and path. Check that events arrive after changing a gate.

5/ Component pattern and post-deploy checks: https://frankx.ai/blog/privacy-first-analytics-cloudflare-2026

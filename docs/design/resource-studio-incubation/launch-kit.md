# Launch kit

Drafts for Frank. Nothing here has been sent or recorded. Every client, name and number in the examples is invented.

## One reader, one action

| Page | Reader | The one button | Quiet way out |
|---|---|---|---|
| `/advisory` | A founder or technology lead with one AI decision | Describe your decision | Decision workbook and architecture review, free |
| `/mentorship` | An engineer or architect moving into applied AI | Send me your question | 30-day workbook and career navigator, free |
| `/resources/architecture-review` | Someone with an agent design | Finish the review | See a finished example, on `/advisory` |
| `/resources/career-navigator` | Someone planning the move | Answer seven questions | See a finished example, on `/mentorship` |
| `/resources` | A founder with a quote on the desk | Download the test workbook | Have me check these numbers, on `/advisory` |

## Before and after

### Private AI Strategy

**What comes in**

> We get about 120 quote requests a month by email, 25 minutes each. A developer wants €15,000 for an AI assistant. Our ERP already has stock and prices. Should we do it?

**What goes back, first lines**

> Not yet. If six in ten drafts are usable, the build takes about two years to pay for itself, and it has not been compared with what your ERP vendor already sells.
>
> The weakest assumption: six in ten is my guess. At four in ten, with 12 minutes of checking, you spend more time than you save and it never pays back.
>
> This week: pull your last 20 requests in the order they came. Next week: run all 20 through your ERP vendor's add-on. Fewer than 12 usable drafts, and you leave it for six months.

### Applied AI Mentorship

**What comes in**

> Cloud solutions architect, eight years in pre-sales. I built two chat demos nobody uses. I have six hours a week. Which gap do I close first for an applied AI architect role?

**What goes back, first lines**

> Evaluation. Your discovery and design work is already strong. What is missing is one thing you built, with test results you can show.
>
> Week 1: write 20 fictional questionnaires with the answers you would accept. It is finished when a colleague has checked all 20 and you settled every disagreement.
>
> Leave out another certificate for now.

The whole packs are in `lib/sessions/sample-packs.ts`. Tests recompute their arithmetic.

## Demo script, 60 seconds

Screen recording of the architecture review with its built-in fictional example, then `/advisory`. Film the second half only when the sessions are open.

| Time | On screen | Voice |
|---|---|---|
| 0:00 | The finished review of a refund assistant | "This agent answers refund requests. Here is what I would fix before it touches real money." |
| 0:07 | Scroll to the first gap: customer emails go into the prompt as they arrive | "A customer can write an instruction into an email, and the agent reads it as one." |
| 0:17 | Second gap: one admin key covers refunds, edits and email | "One key can refund, edit and delete. Split it, so a bad call cannot do all three." |
| 0:28 | Clear it. Answer two questions for your own system | "Do it for yours. Nine areas, in your browser. It asks for no email." |
| 0:40 | The report reorders, Download | "You get the gaps in the order to close them." |
| 0:48 | `/advisory`, the example at the top | "When one of those gaps is a real decision, send it to me. You get the answer in writing." |
| 0:57 | The address | "frankx.ai, slash resources." |

Read it once with a timer before recording. Silent version: the left column works as captions.

## Email draft for the two free tools

Send only after the tools are live. It says nothing about paid sessions, because those are closed.

**Subject:** Find the gaps in your agent design
**Preview line:** Nine areas, in your browser, no sign-up

> Hi {first name},
>
> I made a review for people who are about to give an AI agent real permissions.
>
> You check nine areas, from who can change the prompt to what a finished task costs. It gives you the gaps in the order to close them. Your answers stay in your browser.
>
> There is a finished example, a refund assistant with twelve open gaps, if you want to see the result first.
>
> Review your agent: https://www.frankx.ai/resources/architecture-review
>
> If you are planning a move into applied AI instead, the career navigator turns seven answers into a 30-day plan: https://www.frankx.ai/resources/career-navigator
>
> If the review misses something you ran into, reply and tell me. I read every answer.
>
> Frank

Before sending: check the example still shows twelve gaps, send it to subscribers only, and keep the unsubscribe link from the template.

## Where every claim comes from

| Claim on the pages | Source | Status |
|---|---|---|
| AI Architect in Oracle's EMEA AI Center of Excellence until May 2026 | Frank's LinkedIn post, 31 May 2026 | Frank's own account, and the experience page says so |
| Impact Fellow, University of Amsterdam | University profile page, 24 December 2026 | Confirmed by the university |
| "Open and run my work": tool authority lab, eval harness lab | Public repository `frankxai/ai-architect-academy`, commits under Frank's name | Opened and public. How much of the code an agent wrote is not recorded there |
| "I work alone, and nobody else joins the call" | None | **Frank confirms** |
| "One exercise or workflow I have run myself" | None | **Frank confirms he can keep this for every client** |
| Reply and written pack within two working days | `REPLY_WORKING_DAYS` | **Frank confirms the capacity** |
| Tuesday to Thursday, 14:00 to 17:00 Amsterdam time | #1574 | **Frank confirms** |
| €300 and €200, including VAT | `lib/sessions/offers.ts` | Approved by Frank, 29 December 2026 |
| The workbook filled in with the client's numbers | `lib/resource-studio/offers.ts` | **New. Frank confirms** |
| One written reply to a test result or finished project, within 60 days | `lib/resource-studio/offers.ts` | **New. Frank confirms** |
| Money back, moving a session up to 24 hours before | #1574 and `/legal/refund` | **Frank approves, and has the EU withdrawal rules checked** |
| Every figure in the four packs | Invented and labelled so | Arithmetic tested |
| Client results, testimonials | None exist for these sessions | Left out. Ask the first buyers for permission to quote them |

## When a visitor does not give permission

The box is not ticked for them. If they send without it, nothing leaves the browser. The form says so, keeps their text, moves focus to the message, and offers two ways on: tick the box, or open the same text as their own email. An attached tool result can be removed first. `scripts/tests/session-request.e2e.mjs` checks this at 375 and 1440 px with invented data, and answers every intake call itself.

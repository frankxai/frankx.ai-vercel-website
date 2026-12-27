# AI Architect studio: goals and website check

Builds on the [first release](../architect/design-lock.md). The desk on the left and the paper sheet on the right stay as they are.

## Choosing a goal

| Direction | Verdict |
| --- | --- |
| A page of goal cards before the desk | Rejected. It adds a click before the visitor can say anything. |
| B goals as choices above the text box | Chosen. The first screen still ends in a text box, and the goal changes the question, the example and how much may be asked. |
| C an open first question that sorts visitors | Rejected. It spends a turn to learn what one tap can say. |

- Six goals run on the desk: one job, an AI operating system, a workforce, a business, a family, something extraordinary. All of them end in the same one-page blueprint.
- The most the agent may ask goes from three to six, by goal. It stops earlier when it knows enough.
- Two goals have their own page: the website check and the AI Architect Academy. There is no page for the forward deployed engineer path yet, so it is not listed.
- Another page can link to a goal with `/architect?goal=workforce`.

## Website check

| Direction | Verdict |
| --- | --- |
| A score out of 100 with a gauge | Rejected. No evidence supports the number, and it hides what to change. |
| B the same desk: address and task on the left, report sheet on the right | Chosen. Facts appear first, then the written report, and the visitor keeps one page. |
| C a chat about the website | Rejected. The visitor has nothing to answer until the pages have been read. |

- Code reads the pages and decides the facts: crawler rules, text in the source, page addresses, form labels. Each is Fine, Fix or Could not tell.
- The model answers ten buyer questions. Code looks up every quote on the page and drops an answer or conflict without one. The sheet says how many were dropped. The reading of a quote is still the model's.
- It submits nothing and says so. It never claims that a task works.
- It opens public addresses only. Each redirect and each resolved address is checked, and the connection uses the address that was checked.
- The front page is opened because the visitor asked for it. After that it follows robots.txt.
- Limits: 6 checks per visitor per hour, 10 per website per hour, 100 per day in total. Every deployment, previews included, closes when the counter is missing.
- `/agent-ready` keeps its technical checks for developers and is unchanged.

## Evidence

Goals: [390 px](screens/start-390.png) · [768 px](screens/start-768.png) · [1440 px](screens/start-1440.png)
A goal chosen: [390 px](screens/goal-390.png) · [768 px](screens/goal-768.png) · [1440 px](screens/goal-1440.png)
Website check, start: [375 px](screens/web-start-375.png) · [768 px](screens/web-start-768.png) · [1440 px](screens/web-start-1440.png)
Website check, done: [375 px](screens/web-done-375.png) · [768 px](screens/web-done-768.png) · [1440 px](screens/web-done-1440.png)
Refused: [375 px](screens/web-refused-375.png) · Working: [768 px](screens/web-working-768.png)

Local Chromium captures of a production build, with a scripted answer in place of the model and an invented business. The state of `/architect` before this change is in the [first release](../architect/design-lock.md#evidence). No page scrolled sideways, focus moved to the heading, and entries were kept after a refusal.

Reading, checks and quotes are covered by `scripts/tests/architect-website.test.mjs`. The reader and checks also ran on a local build of this site without the model.

Not tested yet: an answer from the live model, and reading an outside website over the open internet.

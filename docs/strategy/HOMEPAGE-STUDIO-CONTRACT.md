# Studio homepage contract

Written by Claude on 22 December 2026. **Merging this file is Frank's approval of the page it describes.** No page code may start before that, as `HOMEPAGE-PRESERVATION-CONTRACT.md` requires for a structural replacement. That contract stays in force.

## What Frank chose

On 22 December 2026 Frank made two choices in two chats:

1. Design A of three homepage studies: the late-night studio, warm and dark, with the piano. The studies are on the branch `v0/homepage-direction-studies`, with pictures in `docs/evidence/home-studies/`.
2. The headline "Get extraordinary with AI", a rotating line below it, and the buttons "Meet your AI Architect" and "Work with Frank". See pull requests 1523 and 1525.

Asked which opening FrankX should get, he answered: "Combine both."

## The page, in order

| # | Section | What a visitor finds |
|---|---|---|
| 1 | Opening | The studio photo across the whole screen. "Get extraordinary with AI", the rotating line, the two buttons, and a small card that plays the latest release |
| 2 | Systems | What Frank builds with AI, with links to Agentic Creator OS, the architecture hub and the products |
| 3 | Release | The current release, the music catalogue and the Music Lab |
| 4 | Cast | Mini Frank and FRANK-Ω |
| 5 | Books | Three books and the way to the shelf |
| 6 | Writing | The latest articles from the blog, and the library |
| 7 | More rooms | Plain links to the ecosystem map, Design Lab, guides, mental models and tools |
| 8 | Founders | An invitation, with Start here, the Founder Stack Map and the Founder's Circle |
| 9 | Letters | The newsletter sign-up |
| 10 | Questions | The current questions and answers |

**One change from design A.** Systems moves from fifth place to second. The headline now promises something about AI, and in design A a visitor passed music, characters and books before seeing any. To keep the original order, change `SECTIONS` in the test and this table before merging.

Sections 6, 7, 9 and 10 were not in design A. They carry jobs that the preservation contract protects.

## What happens to today's page

| Value | Today | On the studio page | Result |
|---|---|---|---|
| Identity and voice | Portrait, rotating headline | Studio photo, Frank's name and his first-person text | Better |
| AI architecture authority | Logo bar, animated atlas, architecture section | The Systems section, second on the page | Preserved, shorter |
| Music and creative proof | Player in the hero, Music Lab section | Player in the opening, Release section | Preserved |
| Products and tools | Six cards | Links in Systems | **Reduced** |
| Books, library and articles | Three sections | Books and Writing | Preserved, shorter |
| Founder pathways | Final call to action | Work with Frank in the opening, Founders section | Better |
| Human Layer boundaries | Not on the page | Not on the page | Unchanged |
| Conversion and newsletter | Sign-up and final call to action | Two buttons, Founders, Letters | Preserved |
| Accessibility and motion | Pause button, reduced motion | The same rules, checked by the test | Preserved |
| Search and structured data | Page metadata, questions markup | Questions markup stays. Title and description are rewritten to match the headline | Better |

**These leave the homepage. Merging approves their removal:**

- the row of technology logos
- the animated Mind Palace atlas
- the interactive route selector
- the Arcanea banner
- the Design Lab picture grid
- the Learning Hub cards
- the FRANK-Ω digital twin section

Their own pages stay. "More rooms" and the Cast section link to the ones that have a page of their own.

## Rules for the words

- No full stop at the end of a heading.
- Sentence case. No all caps.
- Nothing smaller than 16 pixels.
- No prices. The Founder's Circle price stays on its own page.
- The sentence that FrankX is independent of Oracle stays.
- Frank's title is AI Architect.

## What the test checks

`scripts/tests/homepage-studio-contract.test.mjs` does nothing to the current page. It applies from the moment `app/page.tsx` shows `HomeStudio`. It also runs against a small sample page every time, and must reject that sample when any rule is broken, so it cannot pass by checking nothing.

`homepage-mind-palace-contract.test.mjs` insisted that `app/page.tsx` shows `HomePageElite`. It now accepts either page, and exactly one of them.

The test reads code. These still need a person or a browser before release:

- side-by-side pictures at 375, 768 and 1440 pixels
- keyboard, visible focus and reduced motion
- the HTML size budget of 305,000 bytes
- an origin file for the three pictures from `public/images/flagship-preview/`, which have none today
- a click on every link

## Before the page can go live

1. `/architect` has to exist. It answers 404 today and arrives with pull request 1522. Until then the first button would lead nowhere.
2. The page title still says "Music, books and imagined worlds". The title, the description, the questions and the text version in `lib/homepage-markdown.ts` have to say the same as the new page.
3. The page is built in its own pull request, with `HomePageElite` left in place so that going back is one small change.
4. A reviewer from another AI provider reads it.

## How this fits the open pull requests

- **1523 and 1525** put the new headline on today's page. They can go first as a quick step, or be closed once the studio page is ready. This contract repeats their hero rules, because their tests only read `HomePageElite`.
- **1521** adds three doors under today's hero. The Founders section and "Work with Frank" do that job on the studio page.
- **1510** adds two quiet links and new text to today's hero, and a new page title. None of it carries over to the studio page by itself.

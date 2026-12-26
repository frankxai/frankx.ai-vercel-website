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
| 1 | Opening | Obsidian prism backdrop (or studio photo). "Get extraordinary with AI", the rotating line, the two buttons, and a small card that plays the latest release |
| 2 | Systems | What Frank builds with AI, with links to Agentic Creator OS, the architecture hub and the products |
| 3 | Ecosystem atlas | All nine connected sites and systems across Practice, Worlds, and Ventures, with direct links out and to `/ecosystem` |
| 4 | Release | The current release, the music catalogue and the Music Lab |
| 5 | Cast | Real solo founder portrait alongside the framed 16:9 Amsterdam Crew plate (Mini Frank and FRANK-Ω), with links to Frank's own page and the Mini Me storyboard |
| 6 | Books | At least three curated cloth-jacket books (`BookJacket`) and the way to the shelf |
| 7 | Writing | The latest articles from the blog, and the library |
| 8 | More rooms | Plain links: the ecosystem, the map, Design Lab, the lab, guides, students, watch, mental models and tools |
| 9 | Founders | An invitation, with Start here, the Founder Stack Map and the Founder's Circle |
| 10 | Letters | The newsletter sign-up |
| 11 | Questions | The current questions and answers, at least six |

**Two changes from design A (updated 26 December 2026).** Systems moves from fifth place to second, because the headline promises something about AI. Ecosystem atlas sits directly behind Systems as a static Server Component (zero GSAP/Framer JS) so visitors see all nine connected sites across Practice, Worlds, and Ventures. The opening allows `obsidian-prism-hero.webp` alongside `music-lab-studio-v2.webp` (with provenance sidecar). Cast pairs a solo founder portrait with the twilight Amsterdam Crew plate, replacing the `"A feeling. Then a song."` card and Oracle slide photo. Books uses the existing code-rendered `BookJacket` cloth covers. To change section order, update `SECTIONS` in `scripts/tests/helpers/studio-homepage-rules.mjs` and this table before merging.

Sections 3, 7, 8, 10 and 11 were not in design A. They carry jobs that the preservation contract protects.

## What happens to today's page

| Value | Today | On the studio page | Result |
|---|---|---|---|
| Identity and voice | Portrait, rotating headline | Studio photo, Frank's name and his first-person text | Better |
| AI architecture authority | Logo bar, animated atlas, architecture section | The Systems section and static 9-site Ecosystem atlas | Preserved, faster |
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
- the interactive route selector
- the Arcanea banner
- the Design Lab picture grid
- the Learning Hub cards
- the FRANK-Ω digital twin section
- Frank's story, with the miniature studio. The Cast section takes its place

Their own pages stay. The test requires a link to each page on this site that the cards led to: `/students`, `/watch`, `/guides`, `/tools`, `/lab`, `/map`, `/design-lab`, `/frankx`, `/frank-riemer` and the storyboard. The static Ecosystem atlas keeps direct links to Vibe OS, Arcanea, Starlight Intelligence, GenCreator, and Agentic Income. Frank's story links to coaching and research live on their own pages.

## Rules for the words

- No full stop at the end of a heading.
- Sentence case. No all caps.
- Nothing smaller than 16 pixels.
- No prices. The Founder's Circle price stays on its own page.
- The sentence that FrankX is independent of Oracle stays.
- Frank's title is AI Architect.

## What the tests check

The rules live in `scripts/tests/helpers/studio-homepage-rules.mjs`. They do nothing to the current page and apply from the moment `app/page.tsx` shows `HomeStudio`.

- **The code**, in `homepage-studio-contract.test.mjs`, as part of `test:homepage-release`: every room is there and receives its books, articles, questions and release. The rotating line is shown, changes and can be paused. The release plays through the shared music player, the newsletter uses the shared form, reduced motion is handled, nothing plays by itself, and pictures have an origin file.
- **The finished page**, in `homepage-html-budget.rendered.test.mjs`, which already runs after each build: the order of the sections, the headline, the buttons, both characters, real books and articles, questions with their answers, a sign-up form that can be sent, a heading in every section, every link inside its own section, Frank's title, prices and text size. Each section carries `data-home-section` with its name. The page is checked as it shows at 375, 768 and 1440 pixels. Hidden content does not count, except an answer that opens on a click. This also covers shared parts such as the sign-up form. The size budget of 305,000 bytes stays.

Both sets of rules run against a small sample on every release check. They have to accept the correct sample and reject every broken one.

`homepage-mind-palace-contract.test.mjs` insisted that `app/page.tsx` shows `HomePageElite`. It now accepts either page, and exactly one of them. The count of nine atlas rooms applies only to the current page.

Three known limits:

- The HTML cannot prove what a browser shows. Styles from a stylesheet, position, colour or an overlay can still hide a part. The pictures at three sizes below are required for that reason, and nobody may skip them.
- The code check expects the headline and the rotating lines in single quotes, one line per entry, as the current page writes them. Other spelling fails, although the page would be the same. A clear message names the rule.
- The check for picture origin files reads paths such as `/images/home/...`. It misses a picture that is loaded with an `import`, so a reviewer has to look for those.

These still need a person or a browser before release:

- side-by-side pictures at 375, 768 and 1440 pixels
- playing the release, using the pause button, the keyboard and reduced motion
- a click on every link

## Before the page can go live

1. `/architect` has to exist. It answers 404 today and arrives with pull request 1522. Until then the first button would lead nowhere.
2. The page title still says "Music, books and imagined worlds". The title, the description, the questions and the text version in `lib/homepage-markdown.ts` have to say the same as the new page.
3. The newsletter form is a shared part with text smaller than 16 pixels. It needs its own pull request first, because a homepage pull request may not change shared parts.
4. The three pictures from `public/images/flagship-preview/` need an origin file.
5. The page is built in its own pull request, with `HomePageElite` left in place so that going back is one small change.
6. A reviewer from another AI provider reads it.

## How this fits the open pull requests

- **1523 and 1525** put the new headline on today's page. They can go first as a quick step, or be closed once the studio page is ready. This contract repeats their hero rules, because their tests only read `HomePageElite`.
- **1521** adds three doors under today's hero. The Founders section and "Work with Frank" do that job on the studio page.
- **1510** adds two quiet links and new text to today's hero, and a new page title. None of it carries over to the studio page by itself.

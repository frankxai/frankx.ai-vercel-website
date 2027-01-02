# Guided funnel

You describe your offers once, in `funnel.json`. This turns that file into:

- **A page** that starts with something free, asks two questions and shows one proposal with its price.
- **`llms.txt` and `offers.json`**, so search engines and AI assistants read the same offers and prices.
- **An MCP server**, so somebody's agent can ask what fits and prepare a message for them to send.

All of them use the same rules, so a visitor and an agent get the same answer. No AI model runs, nothing is stored and there is nothing to pay for.

It is the small version of the funnel on [frankx.ai/start](https://frankx.ai/start).

## Try it

```bash
npm install
npm test
npm run site
```

Open `site/index.html`. It is one file without outside requests, and you can put it on any host. Without JavaScript, every proposal is on the page.

## Make it yours

Edit `funnel.json`, then run:

```bash
npm run check
```

It lists where each answer leads and tells you what is wrong. It refuses a file when:

- an answer leads to an offer that does not exist
- an offer closes on a date and nothing replaces it
- no answer leads to something free
- a link is not an `https` address
- white text would be hard to read on your colour

| Field | What it is for |
|---|---|
| `free` | What a visitor can use before they answer anything |
| `paths` | The first question's answers, each with a second question |
| `answers[].offer` | The one offer for that answer |
| `answers[].because` | The reason, in one sentence the visitor would agree with |
| `answers[].later` | What could come after it, or `null` |
| `offers[].enquiry` | `true` opens a message in the visitor's mailbox, `false` opens the page |
| `offers[].closes` | A date (`yyyy-mm-dd`, UTC) on which the offer leaves every output |

Offers with a date need a fresh build on that day, so schedule `npm run site` daily if you use one.

## Connect an agent

```bash
claude mcp add my-funnel -- node "$PWD/dist/src/mcp.js" "$PWD/funnel.json"
```

| Tool | What it returns |
|---|---|
| `list_offers` | Every open offer with its price |
| `recommend_offer` | One offer for one answer, with the reason |
| `prepare_enquiry` | A message and a mail link for the person to send |

The server runs on your machine over stdio. To offer it to visitors, put `createServer()` from `src/server.ts` behind an HTTP transport and add a rate limit. [`mcp-server-kit`](../mcp-server-kit) has one.

## Let an agent set it up

`AGENTS.md` has the questions to ask, the order to work in and what needs your approval. Open this folder in Claude Code or another coding agent and say: "Set this up for my business."

## What it does not do

It does not take payments, book a calendar slot, send mail or measure visits. A booking link works as an offer's `url`.

MIT licence.

# Set up this funnel for a business

You are setting this up for the owner of a business. The result is a page and an MCP server that recommend one honest next step.

## 1. Ask the owner

Ask these together, once. Use a website or price list first if they give you one.

1. What do people come to you for, in their words?
2. What can someone use for free today, and where is it?
3. What do you sell, at what price, and what is included?
4. Who should not buy from you, and what should they do instead?
5. Which two facts about a customer decide what you would suggest?
6. Which address should enquiries go to?

## 2. Fill in `funnel.json`

- Copy prices and terms exactly. If one is missing, ask. Never estimate it.
- Write `because` from the customer's side, in one sentence.
- Give at least one answer a free offer.
- Use real pages for every `url`, and open each one to check it.
- Do not add testimonials, numbers, guarantees or deadlines the owner did not give you.

## 3. Check it

```bash
npm install
npm test
npm run check
npm run site
```

Open `site/index.html` at a phone width and a desktop width. Go through every answer. Use only the keyboard once.

Show the owner the list from `npm run check` and ask whether they would say the same to a customer. Change the rules until they would.

## 4. Ask before you publish

Publishing, changing a domain, connecting payments and sending a message all need the owner's yes. Prepare the step, show it, then wait.

## Keep it true

Change `funnel.json` when a price or an offer changes, then run the checks and the build again. Do not edit files in `site/`.

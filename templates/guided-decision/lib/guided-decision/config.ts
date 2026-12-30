/**
 * Change this file and nothing else. It holds your questions, your rule for the answer and your offers.
 * The page, the brief to download, the request form and the MCP server all read it.
 *
 * The example is an invented bookkeeper. Every number in it is a placeholder: replace them before you publish.
 */
import type { Config } from './engine'

/** Example prices. Put your own here, so that a price can only be wrong in one place. */
const SOFTWARE = 30
const SERVICE = 250
const REVIEW = 90

const euro = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`

export const config: Config = {
  /** Used for the names of the MCP tools: books_decide, books_prepare_request. */
  service: 'books',
  owner: 'Your Name',
  site: 'https://example.com',
  path: '/decide',
  /** Where a request goes. Leave `endpoint` empty and the form opens an email instead. */
  email: 'you@example.com',
  endpoint: '',

  title: 'Find out if you should still do your own books',
  promise: 'Answer four questions. You get a straight answer and what to do first. It is free and needs no email.',
  /** Pictures are optional. Put files in /public and name them here or on a question. */
  picture: undefined,

  questions: [
    {
      id: 'who',
      kind: 'choice',
      ask: 'Who does the books today?',
      options: [
        { id: 'me', label: 'I do' },
        { id: 'team', label: 'Someone in my team' },
        { id: 'nobody', label: 'Nobody, really' },
      ],
    },
    { id: 'hours', kind: 'number', ask: 'How many hours a month does it take?', unit: 'hours a month', start: 6, min: 1, max: 80, after: (a) => `That is ${a.n('hours') * 12} hours a year.` },
    { id: 'rate', kind: 'number', ask: 'What could you earn in one of those hours?', unit: 'euros an hour', start: 60, min: 10, max: 500, after: (a) => `So your books cost you ${euro(a.n('hours') * a.n('rate'))} a month.` },
    {
      id: 'late',
      kind: 'choice',
      ask: 'How often is something late or wrong?',
      options: [
        { id: 'never', label: 'Almost never' },
        { id: 'sometimes', label: 'A few times a year' },
        { id: 'often', label: 'Most months' },
      ],
    },
  ],

  /** Your rule. Be ready to say no: a result that always ends in a sale is not worth filling in. */
  decide: (a) => {
    const cost = a.n('hours') * a.n('rate')
    const today = `Your books take ${a.n('hours')} hours a month, worth ${euro(cost)}.`
    if (cost <= SERVICE && a.s('late') !== 'often')
      return {
        headline: 'Keep doing them yourself',
        why: `${today} Handing them over costs about ${euro(SERVICE)}, so you would pay more than you save.`,
        lit: { count: Math.min(Math.round((cost / SERVICE) * 10), 10), of: 10, label: 'How close you are to the point where handing over pays' },
        steps: [`Try bookkeeping software for a month. It costs about ${euro(SOFTWARE)}.`, 'Do the books on one fixed morning each month.', `Look at this again when they take more than ${Math.ceil(SERVICE / a.n('rate'))} hours.`],
        ask: [],
        stop: 'Change your mind when something is late two months in a row.',
        offer: 'free',
        because: 'You do not need me for this.',
      }
    const often = a.s('late') === 'often'
    return {
      headline: often ? 'Hand them over, and start with what is late' : 'Handing them over pays for itself',
      why: often ? `${today} The time matters less than the mistakes. Those get more expensive every month.` : `${today} Handing them over costs about ${euro(SERVICE)}.`,
      lit: { count: 10, of: 10, label: 'You are past the point where handing over pays' },
      steps: ['Collect the last three months in one folder.', 'Write down what was late and why.', 'Ask two bookkeepers for a fixed monthly price.'],
      ask: ['What is not in the monthly price?', 'Who does the work when you are on holiday?', 'How do I get my records back when I leave?'],
      stop: 'Do not sign for longer than three months at first.',
      offer: often ? 'review' : 'service',
      because: often ? 'Find out what is wrong before you pay anyone every month.' : `You get ${a.n('hours')} hours a month back.`,
    }
  },

  /** Free first, then the smallest paid step. The page shows one of them, and only after the answer. */
  offers: [
    { id: 'free', name: 'The checklist I use every month', line: 'Eleven points, one page.', gets: ['The order that saves the most time', 'What to keep, and for how long'], price: 'Free', note: 'No email needed', action: 'Open the checklist', href: '/checklist' },
    { id: 'review', name: 'A written check of your last three months', line: 'I look at your records and write down what is missing or wrong.', gets: ['Every mistake, with how to fix it', 'What to do before the next deadline'], price: euro(REVIEW), note: 'example price', action: 'Ask for a check' },
    { id: 'service', name: 'I do your books every month', line: 'You send the receipts. I do the rest.', gets: ['Records up to date by the fifth', 'One person who knows your business'], price: `${euro(SERVICE)} a month`, note: 'example price', action: 'Ask to start' },
  ],
}

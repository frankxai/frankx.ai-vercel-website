import type { Checked } from '@/lib/architect/website/report-text'

const page = (path: string) => `https://bikes.example${path}`

/** An invented shop, so nobody's real website is on show. */
export const WEBSITE_EXAMPLE: Checked = {
  site: 'A bicycle repair shop',
  task: 'Book a repair for Friday',
  date: '',
  pages: [{ url: page('/'), note: null }, { url: page('/repairs'), note: null }, { url: page('/contact'), note: null }],
  checks: [
    { id: 'bots', state: 'fine', title: 'Search assistants may read the pages', detail: 'robots.txt lets them read every page checked here.' },
    { id: 'source', state: 'fine', title: 'The text is in the page source', detail: 'A simple reader can see it before any script runs.' },
    { id: 'forms', state: 'fix', title: 'A form can trip an assistant', detail: 'A form on /contact has a field without a label (date).' },
  ],
  report: {
    business: 'The shop repairs city bikes and e-bikes for people who live nearby.',
    task: {
      result: 'stops',
      detail: 'An assistant finds the contact form, but the date field has no label and two pages give different repair times. It cannot promise you Friday.',
    },
    fixes: [
      { what: 'Decide how long a repair takes and write the same time on / and /repairs.', who: 'you', done_when: 'Both pages show the same number of days.' },
      { what: 'Give the date field on /contact the label “Day you want to bring the bike”.', who: 'developer', done_when: 'Clicking the label puts the cursor in the field.' },
      { what: 'Write on /repairs what a standard service costs, or where the price starts.', who: 'you', done_when: 'A stranger can find a price in one click from the home page.' },
    ],
    conflicts: [{ fact: 'Repair time', a: { quote: 'Ready in two days', url: page('/') }, b: { quote: 'Please allow a week', url: page('/repairs') } }],
    answers: [
      { question: 'sells', answer: 'Repairs for city bikes and e-bikes.', proof: { quote: 'We repair city bikes and e-bikes', url: page('/') } },
      { question: 'price', answer: '', proof: null },
      { question: 'start', answer: 'With the form on the contact page.', proof: { quote: 'Tell us what is wrong and pick a day', url: page('/contact') } },
    ],
    why: '',
    removed: 0,
  },
  offer: null,
}

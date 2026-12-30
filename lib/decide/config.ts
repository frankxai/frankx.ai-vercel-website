/**
 * Everything a different owner would change: who asks, what they ask, the starting numbers and the offers' words.
 * The sums live in decision.ts and the page in components/decide. See templates/guided-offer/README.md.
 */
export type HarmId = 'minor' | 'customer' | 'money' | 'law'
export type WorkId = 'emails' | 'quotes' | 'documents' | 'reports' | 'other'
export type StepId = 'work' | 'volume' | 'time' | 'cost' | 'harm'

export type Numbers = { tasks: number; minutes: number; hourly: number; price: number }
export type WorkType = {
  id: WorkId
  label: string
  /** "1,500 emails a month" */
  noun: string
  start: Numbers
  /** What to look at before buying anything. */
  first: string
  /** One question for the supplier that fits this work. */
  ask: string
}

export const WORK: readonly WorkType[] = [
  {
    id: 'emails',
    label: 'Answer customer emails',
    noun: 'emails',
    start: { tasks: 1500, minutes: 6, hourly: 30, price: 20000 },
    first: 'Open your helpdesk and look for an AI reply feature. Many plans already include one, and you can try it this week.',
    ask: 'What does it do with an email that asks for an exception, like a refund after the deadline?',
  },
  {
    id: 'quotes',
    label: 'Write quotes',
    noun: 'quotes',
    start: { tasks: 120, minutes: 25, hourly: 45, price: 15000 },
    first: 'Ask the supplier of your ERP or quoting software what their own AI add-on costs. It already knows your prices.',
    ask: 'Where does it get our prices from, and what happens on the day they change?',
  },
  {
    id: 'documents',
    label: 'Check contracts',
    noun: 'contracts',
    start: { tasks: 30, minutes: 90, hourly: 80, price: 40000 },
    first: 'Write down the five clauses you always check. Test those five with a tool you already pay for, on contracts you may share.',
    ask: 'Does it show the exact sentence behind every finding, so we can check it in seconds?',
  },
  {
    id: 'reports',
    label: 'Write reports',
    noun: 'reports',
    start: { tasks: 40, minutes: 60, hourly: 50, price: 12000 },
    first: 'Give one finished report to the AI assistant your team already has, and ask it to write the next one the same way.',
    ask: 'Can we see which source each number in the report came from?',
  },
  {
    id: 'other',
    label: 'Something else',
    noun: 'tasks',
    start: { tasks: 200, minutes: 15, hourly: 40, price: 10000 },
    first: 'Check whether software you already pay for has an AI feature for this. Try that before you buy anything new.',
    ask: 'Which part of this work does it not do, and who does that part afterwards?',
  },
]

export type Harm = {
  id: HarmId
  label: string
  /** Share of the work time it takes to check one result. A starting guess the reader can change. */
  check: number
  /** The rule that follows. */
  rule: string
  /** "one result that would have ..." */
  would: string
}

export const HARM: readonly Harm[] = [
  { id: 'minor', label: 'Someone fixes it in a minute', check: 0.15, rule: 'Let it run for two weeks, then check ten results at random.', would: 'annoyed your team for a day' },
  { id: 'customer', label: 'A customer notices', check: 0.25, rule: 'For the first month, a person reads every result before it goes out.', would: 'gone wrong in front of a customer' },
  { id: 'money', label: 'It costs real money', check: 0.33, rule: 'A person approves every result with an amount in it. That does not end after the trial.', would: 'cost real money' },
  { id: 'law', label: 'It breaks a contract or a rule', check: 0.5, rule: 'A person signs off every result, always. The AI drafts and never decides.', would: 'broken a contract or a rule' },
]

export type Speaker = { name: string; does: string }
export const STEPS: ReadonlyArray<{ id: StepId; speaker: Speaker; question: string; short: string }> = [
  { id: 'work', speaker: { name: 'Brio', does: 'learns the job first' }, question: 'What should the AI do for you?', short: 'The work' },
  { id: 'volume', speaker: { name: 'Nilo', does: 'writes down what is true' }, question: 'How many do you do in a month?', short: 'How many' },
  { id: 'time', speaker: { name: 'Nilo', does: 'writes down what is true' }, question: 'How long does one take today?', short: 'The time' },
  { id: 'cost', speaker: { name: 'Frank', does: 'does the sum' }, question: 'What would the AI cost?', short: 'The price' },
  { id: 'harm', speaker: { name: 'Riff', does: 'looks for what breaks' }, question: 'What happens when it gets one wrong?', short: 'The risk' },
]

/** The build has to earn its price back within this time. */
export const MONTHS = 24
/** The score used to work out the most you should pay. The reader can change it. */
export const EXPECTED = 14
/** Below this monthly value the work is too small to buy anything for. */
export const SMALL = 300

import type { MapPart } from './SystemMap'

/** Three invented jobs for the map on /start. Each is always labelled as an example. */
export const EXAMPLE_JOBS: readonly { id: string; tab: string; words: string; parts: readonly MapPart[] }[] = [
  {
    id: 'enquiries',
    tab: 'Client enquiries',
    words: 'Client enquiries arrive by email and I answer each one by hand.',
    parts: [
      { name: 'Collect enquiries', who: 'software', job: 'Mail from the contact form and the inbox lands in one sheet, one row each.' },
      { name: 'Draft a reply', who: 'agent', job: 'It reads each row, marks the kind of project and drafts a reply from your past answers.' },
      { name: 'Approve and send', who: 'person', job: 'You read the draft, fix it and send it from your own mailbox. No date or price leaves without you.' },
      { name: 'Keep the answer', who: 'software', job: 'The reply you sent joins the folder that the next draft learns from.' },
    ],
  },
  {
    id: 'publishing',
    tab: 'Weekly publishing',
    words: 'I publish every week, and turning one piece into the rest takes two days.',
    parts: [
      { name: 'Write the piece', who: 'person', job: 'You write or record the one thing you want to say this week.' },
      { name: 'Draft the rest', who: 'agent', job: 'It drafts the newsletter and three posts, using only sentences and facts from your piece.' },
      { name: 'Choose and edit', who: 'person', job: 'You drop what is weak and rewrite what does not sound like you.' },
      { name: 'Schedule it', who: 'software', job: 'What you approved goes out on fixed days. Everything else stays in the folder.' },
    ],
  },
  {
    id: 'documents',
    tab: 'Team documents',
    words: 'My team wants an assistant that can search our own documents.',
    parts: [
      { name: 'Index the folders', who: 'software', job: 'Only the folders you name are indexed, and the index is rebuilt every night.' },
      { name: 'Answer with a source', who: 'agent', job: 'It answers from those files, links the page it used, and says so when it finds nothing.' },
      { name: 'Log what is missing', who: 'software', job: 'Every question without an answer goes on a list.' },
      { name: 'Fix the document', who: 'person', job: 'You add what was missing. The next person who asks gets the answer.' },
    ],
  },
]

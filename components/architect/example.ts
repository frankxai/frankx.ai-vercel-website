import type { Blueprint } from '@/lib/architect/schema'

/** Shown on the empty desk, always labelled as an example. */
export const EXAMPLE: Blueprint = {
  title: 'Enquiry desk for a two-person studio',
  outcome: 'Every enquiry has a drafted reply waiting each morning. You still decide what is sent.',
  parts: [
    { name: 'Collect enquiries', who: 'software', job: 'Mail from the contact form and the studio inbox lands in one sheet, one row each.' },
    { name: 'Sort and draft', who: 'agent', job: 'It reads each row, marks the kind of project, and drafts a reply from your past answers.' },
    { name: 'Approve and send', who: 'person', job: 'You read the draft, fix it, and send it from your own mailbox.' },
  ],
  first_build: {
    scope: 'One sheet, one folder with twenty replies you are proud of, and one scheduled run at seven in the morning.',
    done_when: 'Ten real enquiries in a row need fewer than two edits each.',
  },
  steps: [
    'Copy twenty good replies into one folder.',
    'Send the contact form to the sheet.',
    'Run the draft step by hand on last week’s mail and mark what it got wrong.',
  ],
  risk: {
    what: 'It could promise a date you cannot keep.',
    guard: 'Drafts never contain dates or prices. Those fields stay empty for you.',
  },
  leave_out: 'Automatic sending. Wait until a month of drafts has gone out without a correction.',
  assumptions: [],
  next_step: { offer_id: 'guide-first-agent', why: '' },
}

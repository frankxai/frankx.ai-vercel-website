import {
  deliverSeries,
  seriesFooter,
  type FollowUp,
  type ReviewEmail,
  type SeriesDelivery,
} from '../ai-architect/review-emails.ts'
import { AI_TEAM_GUIDE, guideUrl } from './guide.ts'

const DAY_MS = 24 * 60 * 60 * 1000
const ASKED = `You asked for this at ${guideUrl(AI_TEAM_GUIDE.path)}.`

/** Email 1. Sent at once, to every person who asks. */
export function guideEmail(followUps: boolean, stopUrl: string | null): ReviewEmail {
  return {
    subject: 'Your guide: Build your first AI team',
    text: [
      'Hi,',
      '',
      'Here is the guide, ten pages as a PDF:',
      guideUrl(AI_TEAM_GUIDE.file),
      '',
      'If you have ten minutes now, do pages 3 and 4. Page 3 helps you pick the job. Page 4 is the empty brief. Page 5 shows the brief we tested, in case you get stuck.',
      '',
      'Write the "Done means" lines before you open a chat. We ran the same client letter with a short request and with the brief. None of the five short requests came back clean. Four of the five briefs did.',
      '',
      ...(followUps
        ? ['Two more emails follow, on day 2 and day 5. After that they stop.', '']
        : stopUrl
          ? ['A follow-up about this guide may still arrive in the next five days. The link at the end stops it.', '']
          : []),
      'Reply and tell me which job you picked.',
      '',
      'Frank',
      '',
      ASKED,
      seriesFooter(stopUrl, 'This is the only email you get for this request.'),
    ].join('\n'),
  }
}

/** Emails 2 and 3, scheduled when somebody new signs up. */
export const GUIDE_FOLLOW_UPS: FollowUp[] = [
  {
    delayMs: 2 * DAY_MS,
    build: (stopUrl) => ({
      subject: 'When a second agent is worth paying for',
      text: [
        'Hi,',
        '',
        'We gave two jobs to one agent, and then to six agents working together. Five runs each, same model.',
        '',
        'Job 1, a one-page client letter. One agent with a clear brief: four of five clean, 15 seconds, $0.025 a run. Six agents: also four of five, 55 seconds, $0.13 a run.',
        '',
        'Job 2, checking 200 expense claims against nine rules. Both found all 30 planted errors in every run, with no false alarms. One agent took about 18 seconds and $0.03. Six agents took about 7 seconds and $0.05.',
        '',
        'So look at the shape of your job. If it splits into parts that do not need each other, like a pile of claims, more agents save time. If every sentence depends on the one before, stay with one agent and put the effort into the brief.',
        '',
        'The reviewer on page 8 is a different matter. Run it in a new chat, so it has not seen the builder explain itself.',
        '',
        'This is a small test with invented companies, so measure your own job too. All prompts, answers and grades are in this file:',
        guideUrl(AI_TEAM_GUIDE.data),
        '',
        'Frank',
        '',
        ASKED,
        seriesFooter(stopUrl, ''),
      ].join('\n'),
    }),
  },
  {
    delayMs: 5 * DAY_MS,
    build: (stopUrl) => ({
      subject: 'Keep it, repair it or take it back',
      text: [
        'Hi,',
        '',
        'This is the last email about the guide.',
        '',
        'If you ran the job, you can now make the call on page 9. Keep the team if you would put your name on the result. Repair the brief if the same mistake came back twice. Take the job back if checking takes longer than doing it.',
        '',
        'When you want the next step for free, Agentic Creator OS is the collection of skills, agents and commands I build with. It is open source and made for Claude Code:',
        guideUrl('/acos'),
        '',
        'If you run a company, a practice or a team and want to build one system with me, that is the Orchestrator Lab. Six live weeks in a small group. Dates, seats and price are on the page:',
        guideUrl('/orchestrator-lab'),
        '',
        // Not /newsletter: that form changes nothing for an address already on file, and this one is.
        'My newsletter, Frontier Intelligence, goes out on Fridays. You can switch it on or off here:',
        guideUrl('/newsletter/preferences'),
        '',
        'Frank',
        '',
        ASKED,
        seriesFooter(stopUrl, 'No more emails follow for this request.'),
      ].join('\n'),
    }),
  },
]

export function deliverGuide(delivery: SeriesDelivery) {
  return deliverSeries({ ...delivery, steps: GUIDE_FOLLOW_UPS, first: guideEmail })
}

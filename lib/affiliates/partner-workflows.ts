import { programToRecord, sponsorDecision, type ProgramSource } from '../tools/record.ts'

const workflows = [
  {
    name: 'Apify',
    url: 'https://apify.com',
    task: 'Check a product catalogue',
    example: 'Start with ten pages you have permission to read. Compare the prices and currencies with the source before scheduling a daily run.',
  },
  {
    name: 'ElevenLabs',
    url: 'https://elevenlabs.io',
    task: 'Record a voice briefing',
    example: 'Try the hardest sentence first, using a voice you have permission to use. Check names and numbers against the transcript.',
  },
  {
    name: 'OpenArt',
    url: 'https://openart.ai',
    task: 'Keep a character consistent',
    example: 'Compare a front view and a profile against your original sketch. Check the silhouette, hairline and costume details.',
  },
  {
    name: 'Higgsfield',
    url: 'https://higgsfield.ai',
    task: 'Plan a camera move',
    example: 'Start with a still you own. Try one slow push in and compare the last frame with the first for changes to the subject.',
  },
  {
    name: 'Nous Portal',
    url: 'https://portal.nousresearch.com',
    task: 'Test an agent handoff',
    example: 'Give Hermes a sample brief with a missing deadline. Check whether it asks for the date before drafting a plan.',
  },
]

// Only Apify is cleared for this placement. Never forward a raw referral URL
// to the renderer. The existing /go handler checks eligibility again on click.
export function partnerWorkflows(programs: readonly ProgramSource[], now = new Date()) {
  const matches = programs.filter(program => programToRecord(program).id === 'apify')
  const program = matches.length === 1 ? matches[0] : undefined
  const destination = program?.useHop && program.evidence === 'first-party'
    ? sponsorDecision(programToRecord(program), now).href
    : undefined
  const url = destination ? new URL(destination) : undefined
  const eligible = !!url && ['https://apify.com', 'https://www.apify.com'].includes(url.origin)
    && url.pathname === '/' && !!url.searchParams.get('fpr')?.trim()

  return workflows.map(({ name, url, task, example }) => {
    const sponsored = name === 'Apify' && eligible
    return { name, task, example, sponsored, href: sponsored ? '/go/apify' : url }
  })
}

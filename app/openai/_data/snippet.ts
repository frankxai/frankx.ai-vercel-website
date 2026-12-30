export const TRIAGE_SNIPPET = `import OpenAI from 'openai'

// European project: requests are processed through the eu address.
const client = new OpenAI({ baseURL: 'https://eu.api.openai.com/v1' })

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['cause', 'confidence', 'evidence', 'proposal'],
  properties: {
    cause: { type: 'string', enum: ['power', 'fiber', 'software', 'unknown'] },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    evidence: { type: 'array', items: { type: 'string' } },
    proposal: { type: ['string', 'null'] },
  },
}

export async function triageIncident(incident: string, sources: Map<string, string>) {
  const response = await client.responses.create({
    model: 'gpt-6.2-sol',
    store: false,
    instructions: 'Name the likely cause. List source ids as evidence. Use "unknown" when sources disagree.',
    input: JSON.stringify({ incident, sources: Object.fromEntries(sources) }),
    text: { format: { type: 'json_schema', name: 'incident_triage', strict: true, schema } },
  })

  if (response.status !== 'completed' || !response.output_text) {
    throw new Error('No complete answer. Send the incident to an engineer.')
  }
  const result = JSON.parse(response.output_text)

  // Release rule: a proposal needs a known cause and evidence that exists.
  const evidenceExists = result.evidence.length > 0 && result.evidence.every((id: string) => sources.has(id))
  if (result.proposal && (result.cause === 'unknown' || !evidenceExists)) {
    return { ...result, proposal: null, reason: 'No proposal without evidence' }
  }
  return result // The change ticket still needs an engineer to approve it.
}`

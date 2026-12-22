const WHO = ['person', 'software', 'agent']

const text = (value: unknown) => (typeof value === 'string' ? value : undefined)
const texts = (value: unknown) => (Array.isArray(value) ? value.filter(item => typeof item === 'string') : undefined)
const record = (value: unknown): Record<string, unknown> | undefined =>
  (value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined)

/**
 * A half-written blueprint has not passed the schema yet. This keeps only what the page can show,
 * so a malformed answer ends in the normal retry and not in a crash while someone is reading.
 */
export function readableDraft(value: unknown): Record<string, unknown> {
  const draft = record(value) ?? {}
  const build = record(draft.first_build)
  const risk = record(draft.risk)
  const next = record(draft.next_step)
  const parts = Array.isArray(draft.parts) ? draft.parts.map(record).filter(item => item !== undefined) : undefined
  return withoutEmpty({
    title: text(draft.title),
    outcome: text(draft.outcome),
    parts: parts?.map(part => withoutEmpty({
      name: text(part.name),
      who: WHO.includes(part.who as string) ? part.who : undefined,
      job: text(part.job),
    })),
    first_build: build && withoutEmpty({ scope: text(build.scope), done_when: text(build.done_when) }),
    steps: texts(draft.steps),
    risk: risk && withoutEmpty({ what: text(risk.what), guard: text(risk.guard) }),
    leave_out: text(draft.leave_out),
    assumptions: texts(draft.assumptions),
    next_step: next && withoutEmpty({ offer_id: text(next.offer_id), why: text(next.why) }),
  })
}

function withoutEmpty(value: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined))
}
